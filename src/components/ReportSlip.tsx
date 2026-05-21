import React, { forwardRef } from 'react';
import { getTeacherProfile } from '../utils/profile';

interface ReportSlipProps {
    studentName: string;
    className: string;
    subject: string;
    mark: string | number;
    grade: string;
    examType: string;
}

export const ReportSlip = forwardRef<HTMLDivElement, ReportSlipProps>(
    ({ studentName, className, subject, mark, grade, examType }, ref) => {

        const today = new Date().toLocaleDateString('ms-MY', {
            day: '2-digit', month: 'long', year: 'numeric'
        });

        const { cikguName, schoolName, academicSession } = getTeacherProfile();

        return (
            <div className="absolute overflow-hidden h-0 w-0">
                <div ref={ref} className="p-12 bg-white text-black w-[800px] font-sans">

                    {/* Header */}
                    <div className="text-center border-b-4 border-double border-black pb-4 mb-8">
                        <h1 className="text-2xl font-bold uppercase tracking-wider">Slip Keputusan Pentaksiran Murid</h1>
                        {/* INJECT SCHOOL NAME HERE */}
                        <p className="text-lg font-bold mt-1 uppercase">{schoolName}</p>
                    </div>

                    {/* Student Info Box */}
                    <div className="mb-8 grid grid-cols-2 gap-y-3 gap-x-4 border border-black p-4 text-base">
                        <div>
                            <p><span className="font-bold inline-block w-32">Nama Murid</span>: {studentName}</p>
                            <p><span className="font-bold inline-block w-32">Kelas</span>: {className}</p>
                            {/* INJECT SESSION HERE */}
                            <p><span className="font-bold inline-block w-32">Sesi Akademik</span>: {academicSession}</p>
                        </div>
                        <div>
                            <p><span className="font-bold inline-block w-40">Jenis Pentaksiran</span>: {examType}</p>
                            <p><span className="font-bold inline-block w-40">Mata Pelajaran</span>: {subject}</p>
                            <p><span className="font-bold inline-block w-40">Tarikh Cetakan</span>: {today}</p>
                        </div>
                    </div>

                    {/* Results Table */}
                    <table className="w-full border-collapse border border-black text-left mb-8 text-lg">
                        <thead>
                            <tr className="bg-gray-200">
                                <th className="border border-black p-3 w-3/4">Perkara</th>
                                <th className="border border-black p-3 text-center w-1/4">Keputusan</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td className="border border-black p-3 font-semibold uppercase">
                                    {examType === 'PBD' ? 'Tahap Penguasaan (TP)' : 'Markah Peperiksaan'}
                                </td>
                                <td className="border border-black p-3 text-center font-bold text-xl">{mark}</td>
                            </tr>
                            {examType !== 'PBD' && (
                                <tr>
                                    <td className="border border-black p-3 font-semibold uppercase">Gred KPM</td>
                                    <td className="border border-black p-3 text-center font-bold text-xl">{grade}</td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {/* Teacher's Comment Section */}
                    <div className="mb-12 border border-black p-4 min-h-[120px]">
                        <p className="font-bold mb-4">Ulasan Guru Mata Pelajaran:</p>
                        <div className="border-b border-dashed border-gray-400 w-full mb-6"></div>
                        <div className="border-b border-dashed border-gray-400 w-full mb-6"></div>
                        <div className="border-b border-dashed border-gray-400 w-full"></div>
                    </div>

                    {/* Legend / Info */}
                    <div className="mb-16 text-xs text-gray-700">
                        <p className="font-bold mb-1">* Petunjuk Skala Gred KPM:</p>
                        {examType === 'PBD' ? (
                            <p>TP1-TP2: Perlu Bimbingan | TP3-TP4: Menguasai | TP5-TP6: Cemerlang</p>
                        ) : (
                            <p>A+ (90-100), A (80-89), A- (70-79), B+ (65-69), B (60-64), C+ (55-59), C (50-54), D (45-49), E (40-44), G (0-39)</p>
                        )}
                    </div>

                    {/* Signatures */}
                    <div className="grid grid-cols-2 gap-8 text-center text-base mt-24">
                        <div>
                            {/* INJECT TEACHER NAME HERE */}
                            <p className="font-bold uppercase">{cikguName}</p>
                            <div className="border-b border-black w-3/4 mx-auto mb-2 mt-2"></div>
                            <p>Tandatangan Guru</p>
                        </div>
                        <div>
                            <p className="font-bold invisible">Ibu Bapa</p> {/* Spacer to align signatures */}
                            <div className="border-b border-black w-3/4 mx-auto mb-2 mt-2"></div>
                            <p>Tandatangan Ibu Bapa / Penjaga</p>
                        </div>
                    </div>

                </div>
            </div>
        );
    }
);

ReportSlip.displayName = 'ReportSlip';
