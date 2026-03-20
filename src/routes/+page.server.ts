import { redirect } from '@sveltejs/kit';
import type { Actions } from './$types';

export const actions: Actions = {
    signup: async ({ request, locals: { supabase } }) => {
        const formData = await request.formData();
        const email = formData.get('email') as string;
        const password = formData.get('password') as string;

        const { error } = await supabase.auth.signUp({ email, password });
        if (error) {
            return {
                success: false,
                error: error.message
            };
        }

        return {
            success: true
        };
    },

    login: async ({ request, locals: { supabase } }) => {
        const formData = await request.formData();
        const email = formData.get('email') as string;
        const password = formData.get('password') as string;

        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
            return {
                success: false,
                error: error.message
            };
        }

        throw redirect(303, '/private/schedule');
    },

    logout: async ({ locals: { supabase } }) => {
        const { error } = await supabase.auth.signOut();
        if (error) {
            return {
                success: false,
                error: error.message
            };
        }

        throw redirect(303, '/');
    }
};
