import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: authErr,
    } = await userClient.auth.getUser();

    if (authErr || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { asset_id, license_type = 'standard' } = (await req.json()) as {
      asset_id?: string;
      license_type?: string;
    };

    if (!asset_id) {
      return new Response(JSON.stringify({ error: 'asset_id is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);
    const { data: asset, error: assetErr } = await adminClient
      .from('media_assets')
      .select('id, title, price_cents, license_type, status')
      .eq('id', asset_id)
      .eq('status', 'active')
      .single();

    if (assetErr || !asset) {
      return new Response(JSON.stringify({ error: 'Asset not found or inactive' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Server-side price calculation matching UI license tier
    let finalPriceCents = Number(asset.price_cents || 0);
    if (finalPriceCents > 0) {
      if (license_type === 'extended' && asset.license_type !== 'extended') {
        finalPriceCents = Math.round(finalPriceCents * 2);
      } else if (license_type === 'standard' && asset.license_type === 'extended') {
        finalPriceCents = Math.round(finalPriceCents / 2);
      }
    }

    if (finalPriceCents <= 0) {
      return new Response(JSON.stringify({ free: true, asset_id: asset.id }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const rzpKeyId = Deno.env.get('RAZORPAY_KEY_ID') ?? '';
    const rzpKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET') ?? '';
    const currency = Deno.env.get('RAZORPAY_CURRENCY') || 'USD';

    if (!rzpKeyId || !rzpKeySecret) {
      return new Response(JSON.stringify({ error: 'Razorpay secrets are not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const authString = btoa(`${rzpKeyId}:${rzpKeySecret}`);
    const orderRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authString}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: finalPriceCents,
        currency,
        receipt: `nat_${asset.id.slice(0, 8)}_${Date.now()}`,
        notes: {
          asset_id: asset.id,
          buyer_id: user.id,
          license_type,
        },
      }),
    });

    if (!orderRes.ok) {
      const errText = await orderRes.text();
      return new Response(JSON.stringify({ error: `Razorpay order failed: ${errText}` }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const orderData = (await orderRes.json()) as {
      id: string;
      amount: number;
      currency: string;
    };

    const { error: purchaseErr } = await adminClient.from('purchases').insert({
      asset_id: asset.id,
      buyer_id: user.id,
      amount_paid_cents: finalPriceCents,
      stripe_session_id: orderData.id,
      status: 'pending',
    });

    if (purchaseErr) {
      return new Response(JSON.stringify({ error: purchaseErr.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(
      JSON.stringify({
        orderId: orderData.id,
        amount: orderData.amount,
        currency: orderData.currency,
        keyId: rzpKeyId,
        assetTitle: asset.title,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
