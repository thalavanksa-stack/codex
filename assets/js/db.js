// DB Module - Adapter Pattern for LocalStorage & Supabase
// Seamlessly switches between local and cloud backends

class LocalStorageAdapter {
    _get(table) {
        return JSON.parse(localStorage.getItem(`db_${table}`) || '[]');
    }

    _save(table, data) {
        localStorage.setItem(`db_${table}`, JSON.stringify(data));
    }

    async list(table) {
        return { data: this._get(table), error: null };
    }

    async create(table, payload) {
        const data = this._get(table);
        const newItem = {
            id: Math.random().toString(36).substr(2, 9),
            created_at: new Date().toISOString(),
            ...payload
        };
        data.push(newItem);
        this._save(table, data);
        return { data: newItem, error: null };
    }

    async update(table, id, payload) {
        const data = this._get(table);
        const index = data.findIndex(item => item.id === id);
        if (index > -1) {
            data[index] = { ...data[index], ...payload };
            this._save(table, data);
            return { data: data[index], error: null };
        }
        return { data: null, error: { message: 'Item not found' } };
    }

    async delete(table, id) {
        const data = this._get(table);
        const filtered = data.filter(item => item.id !== id);
        this._save(table, filtered);
        return { data: null, error: null };
    }
}

class SupabaseAdapter {
    constructor(client) {
        this.client = client;
    }

    async list(table) {
        const { data, error } = await this.client.from(table).select('*').order('created_at', { ascending: false });
        // Transform for demo/mock if needed, but standard Supabase returns {data, error}
        return { data: data || [], error };
    }

    async create(table, payload) {
        const { data, error } = await this.client.from(table).insert([payload]).select().single();
        return { data, error };
    }

    async update(table, id, payload) {
        const { data, error } = await this.client.from(table).update(payload).eq('id', id).select().single();
        return { data, error };
    }

    async delete(table, id) {
        const { error } = await this.client.from(table).delete().eq('id', id);
        return { data: null, error };
    }
}

const DB = {
    adapter: null,

    init() {
        if (window.supabaseClient) {
            console.log('🔌 DB: Using Supabase Adapter');
            this.adapter = new SupabaseAdapter(window.supabaseClient);
        } else {
            console.log('💾 DB: Using LocalStorage Adapter (Offline/Fallback)');
            this.adapter = new LocalStorageAdapter();
        }
        this.seed();
    },

    async list(table) { return this.adapter.list(table); },
    async create(table, payload) { return this.adapter.create(table, payload); },
    async update(table, id, payload) { return this.adapter.update(table, id, payload); },
    async delete(table, id) { return this.adapter.delete(table, id); },

    // Helpers
    async findByIMEI(imei) {
        const { data } = await this.list('services');
        return data.filter(s => s.imei === imei && s.status === 'completed');
    },

    async getWarranty(serviceId) {
        const { data } = await this.list('warranty');
        return data.find(w => w.service_id === serviceId);
    },

    seed() {
        // Only seed LocalStorage for now to avoid polluting prod DB
        if (this.adapter instanceof LocalStorageAdapter) {
            if (!localStorage.getItem('db_services')) {
                this.adapter.create('services', {
                    work_code: 'IPC-99821',
                    customer: 'Sami',
                    device: 'iPhone 14 Pro',
                    imei: '358700001234567',
                    status: 'completed',
                    est_date: '2026-02-15',
                    notes: 'Screen replacement',
                    cause: 'Dropped by customer',
                    more_info: 'Needs genuine part'
                });
            }
            if (!localStorage.getItem('db_kb')) {
                localStorage.setItem('db_kb', JSON.stringify([
                    { model: 'iPhone 11', tips: 'Common Audio IC failure.', parts: 'Audio IC' },
                    { model: 'iPhone 12', tips: 'OLED screen is fragile.', parts: 'OLED Panel' }
                ]));
            }
        }
    }
};

// Auto-init on load (after supabase-provider runs)
// We use a small timeout to ensure supabase-provider has run
setTimeout(() => DB.init(), 100);

window.DB = DB;
