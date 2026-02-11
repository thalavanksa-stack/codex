// Authentication Logic with Supabase & LocalStorage Fallback

class LocalAuthAdapter {
    constructor() {
        this.users = {
            'manager@demo.com': { id: 'demo-manager', role: 'manager', password: 'password123' },
            'tech@demo.com': { id: 'demo-tech', role: 'technician', password: 'password123' },
            'customer@demo.com': { id: 'demo-cust', role: 'customer', password: 'password123' }
        };
    }

    async signIn(email, password) {
        // Simple mock login
        const user = this.users[email];
        if (user && user.password === password) {
            const session = {
                user: { id: user.id, email: email },
                access_token: 'mock-token-' + Date.now()
            };
            sessionStorage.setItem('demo_session', JSON.stringify(session));
            sessionStorage.setItem('demo_role', user.role);
            return { data: { session }, error: null };
        }
        return { data: null, error: { message: 'Invalid credentials (Demo Mode: use password123)' } };
    }

    async signOut() {
        sessionStorage.removeItem('demo_session');
        sessionStorage.removeItem('demo_role');
        return { error: null };
    }

    async resetPassword(email) {
        if (this.users[email]) {
            return { data: {}, error: null }; // Simulate success
        }
        return { data: null, error: { message: 'User not found' } };
    }

    getSession() {
        return JSON.parse(sessionStorage.getItem('demo_session'));
    }
}

class SupabaseAuthAdapter {
    constructor(client) {
        this.client = client;
    }

    async signIn(email, password) {
        return await this.client.auth.signInWithPassword({ email, password });
    }

    async signOut() {
        return await this.client.auth.signOut();
    }

    async resetPassword(email) {
        return await this.client.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + '/reset-password.html',
        });
    }

    async getSession() {
        const { data } = await this.client.auth.getSession();
        return data.session;
    }

    async getUserRole(userId) {
        const { data, error } = await this.client.from('profiles').select('role').eq('id', userId).single();
        if (error) return null;
        return data.role;
    }
}

const Auth = {
    adapter: null,

    init() {
        if (window.supabaseClient) {
            console.log('🔒 Auth: Using Supabase Adapter');
            this.adapter = new SupabaseAuthAdapter(window.supabaseClient);
        } else {
            console.log('🔑 Auth: Using LocalStorage Adapter (Offline/Demo)');
            this.adapter = new LocalAuthAdapter();
        }
    },

    async login(email, password, role) {
        if (!this.adapter) this.init();

        const { data, error } = await this.adapter.signIn(email, password);
        if (error) return { error };

        // Role verification
        let userRole = role; // Default assumption for demo
        if (this.adapter instanceof SupabaseAuthAdapter) {
            const fetchedRole = await this.adapter.getUserRole(data.user.id);
            if (fetchedRole) userRole = fetchedRole;
        } else {
            // Local adapter stores role in session during sign in
            userRole = sessionStorage.getItem('demo_role');
        }

        if (userRole !== role && role !== 'customer' && role !== 'partner') { // Customers/Partners might not have strict roles in early dev
            // Optional: Strict role check
            // return { error: { message: `Role mismatch: Account is ${userRole}` } };
        }

        return { data };
    },

    async signOut() {
        if (!this.adapter) this.init();
        await this.adapter.signOut();
        window.location.href = 'login.html';
    },

    async resetPassword(email) {
        if (!this.adapter) this.init();
        return await this.adapter.resetPassword(email);
    },

    checkSession(requiredRole) {
        // Synchronous check for UI/Redirects
        const session = this.adapter instanceof SupabaseAuthAdapter
            ? null // Supabase is async, handled by onAuthStateChange usually
            : JSON.parse(sessionStorage.getItem('demo_session'));

        // For simple vanilla JS, we might rely on the synchronous storage for demo
        // or just return if we have a session.
        // If using Supabase, we should ideally use the async getSession in the page logic.
        return session;
    }
};

window.Auth = Auth;
