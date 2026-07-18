import { supabase } from './supabaseClient';

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  experience: string;
  rating: number;
  availability: string;
  avatar_initials: string;
}

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  type: string;
  status: string;
  doctors?: { name: string };
  profiles?: { full_name: string };
}

export interface Profile {
  id: string;
  role: string;
  full_name?: string;
  phone?: string;
  dietary_preference?: string;
  health_goal?: string;
  prakriti_type?: string;
}

export const db = {
  async getProfile(userId: string) {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (error) throw error;
    return data as Profile;
  },

  async updateProfile(userId: string, updates: Partial<Profile>) {
    const { error } = await supabase.from('profiles').update(updates).eq('id', userId);
    if (error) throw error;
  },

  async getDoctors() {
    const { data, error } = await supabase.from('doctors').select('*');
    if (error) throw error;
    return data as Doctor[];
  },

  async getMyAppointments(userId: string, role: string) {
    let query = supabase.from('appointments').select(`
      id, appointment_date, type, status,
      doctors (name), profiles (full_name)
    `).order('appointment_date', { ascending: true });

    if (role === 'doctor') {
      // Find the doctor record for this user first
      const { data: doc } = await supabase.from('doctors').select('id').eq('user_id', userId).single();
      if (doc) {
        query = query.eq('doctor_id', doc.id);
      } else {
        return []; // Doctor profile not setup
      }
    } else {
      query = query.eq('patient_id', userId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data as any[];
  },

  async bookAppointment(patientId: string, doctorId: string, date: Date, type: string) {
    const { error } = await supabase.from('appointments').insert({
      patient_id: patientId,
      doctor_id: doctorId,
      appointment_date: date.toISOString(),
      type: type
    });
    if (error) throw error;
  },

  async upgradeToPaid(userId: string) {
    // Update role in profiles
    const { error } = await supabase.from('profiles').update({ role: 'paid' }).eq('id', userId);
    if (error) throw error;
    // Also update in auth.users user_metadata (using a Supabase edge function or admin API ideally, but since we rely on profiles.role in App.tsx now, this is enough).
    await supabase.auth.updateUser({ data: { role: 'paid' } });
  },

  async getPatients(doctorId: string) {
    // Fetch unique patients who have appointments with this doctor
    const { data: appointments, error } = await supabase.from('appointments')
      .select('patient_id, profiles(full_name, prakriti_type, created_at)')
      .eq('doctor_id', doctorId);
    
    if (error) throw error;
    
    // Deduplicate by patient_id
    const patientsMap = new Map();
    appointments.forEach((appt: any) => {
      if (!patientsMap.has(appt.patient_id)) {
        patientsMap.set(appt.patient_id, {
          id: appt.patient_id,
          name: appt.profiles?.full_name || 'Unknown Patient',
          condition: appt.profiles?.prakriti_type || 'Unassessed',
          last: new Date().toLocaleDateString(), // simplified
          status: 'active'
        });
      }
    });
    return Array.from(patientsMap.values());
  },

  async getPrescriptions(userId: string, role: string) {
    let query = supabase.from('prescriptions').select('*, doctors(name)');
    if (role === 'doctor') {
      const { data: doc } = await supabase.from('doctors').select('id').eq('user_id', userId).single();
      if (doc) query = query.eq('doctor_id', doc.id);
    } else {
      query = query.eq('patient_id', userId);
    }
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async addPrescription(patientId: string, doctorId: string, name: string, type: string, dose: string, time: string) {
    const { error } = await supabase.from('prescriptions').insert({
      patient_id: patientId,
      doctor_id: doctorId,
      medicine_name: name,
      type,
      dosage: dose,
      timing: time
    });
    if (error) throw error;
  },

  async saveRecommendation(userId: string, prompt: string, response: string) {
    const { error } = await supabase.from('recommendations').insert({
      user_id: userId,
      prompt,
      response
    });
    if (error) console.error("Failed to save recommendation", error);
  }
};
