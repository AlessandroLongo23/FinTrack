import { redirect } from '@sveltejs/kit'

export const GET = async ({ url, locals: { supabase } }) => {
    const headers = new Headers({
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    });

    if (url.method === 'OPTIONS') {
        return new Response(null, { headers });
    }

    const token_hash = url.searchParams.get('token_hash')
    const type = url.searchParams.get('type')
    const next = url.searchParams.get('next') ?? '/'

    const redirectTo = new URL(url)
    redirectTo.pathname = next
    redirectTo.searchParams.delete('token_hash')
    redirectTo.searchParams.delete('type')

    if (token_hash && type) {
        const { error } = await supabase.auth.verifyOtp({ type, token_hash })
        if (!error) {
            redirectTo.searchParams.delete('next')
            return Response.redirect(redirectTo, 303)
        }

        redirectTo.pathname = '/auth/error'
        redirectTo.searchParams.set('error', error.message)
        return Response.redirect(redirectTo, 303)
    }

    redirectTo.pathname = '/auth/error'
    redirectTo.searchParams.set('error', 'Missing verification token')
    return Response.redirect(redirectTo, 303)
}