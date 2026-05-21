import { useState, type FormEvent } from 'react';

export default function Onboarding({ onComplete }: { onComplete: () => void }) {
    const [name, setName] = useState('');
    const [school, setSchool] = useState('');
    const [session, setSession] = useState('2026/2027');

    const handleSave = (e: FormEvent) => {
        e.preventDefault();
        const cikguName = name.trim();
        const schoolName = school.trim();
        const academicSession = session.trim();
        if (!cikguName || !schoolName || !academicSession) return;

        localStorage.setItem('cikguName', cikguName);
        localStorage.setItem('schoolName', schoolName);
        localStorage.setItem('academicSession', academicSession);

        onComplete();
    };

    return (
        <div className="fixed inset-0 bg-blue-950 flex items-center justify-center z-[100] p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-left">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-blue-900 mb-2">Selamat Datang, Cikgu! 🇲🇾</h1>
                    <p className="text-slate-600">Sila lengkapkan profil anda sebelum mula menggunakan Buku Markah.</p>
                </div>

                <form onSubmit={handleSave} className="space-y-5">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">
                            Nama Penuh (Mengikut Kad Pengenalan)
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="Cth: AHMAD BIN ABU BAKAR"
                            value={name}
                            // This automatically forces uppercase typing!
                            onChange={(e) => setName(e.target.value.toUpperCase())}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none uppercase"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">
                            Nama Sekolah
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="Cth: SMK Subang Utama"
                            value={school}
                            onChange={(e) => setSchool(e.target.value)}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">
                            Sesi Akademik
                        </label>
                        <input
                            type="text"
                            required
                            value={session}
                            onChange={(e) => setSession(e.target.value)}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-md transition-colors"
                    >
                        Simpan Profil & Mula
                    </button>
                </form>
            </div>
        </div>
    );
}
