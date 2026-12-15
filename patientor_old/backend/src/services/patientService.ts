import patients from "../../data/PatientsEntries.ts";
import { type HealthCheckEntry, type NonSSNPatient, type NewPatient, type Patient } from "../types.ts";
import { v1 as uuid } from 'uuid';

const getPatients = (): NonSSNPatient[] => {
    return patients.map(({id, name, dateOfBirth, gender, occupation, entries}) => ({
        id,
        name,
        dateOfBirth,
        gender,
        occupation,
        entries
    }));
};

const findById = (id: string): Patient | undefined => {
    const patient = patients.find(p => p.id === id);
    return patient;
};

const addPatient = (patient: NewPatient): Patient => {
    const newPatient = {
        id: uuid(),
        ...patient,
        entries: []
    };

    patients.push(newPatient);
    return newPatient;
};

const addEntry = (patientId: string, entry: Omit<HealthCheckEntry, "id">): HealthCheckEntry | undefined => {
    const patient = patients.find(p => p.id === patientId);
    if (!patient) {
        return undefined;
    }

    const newEntry: HealthCheckEntry = {
        id: uuid(),
        ...entry
    };
    patient.entries.push(newEntry);
    return newEntry;
};

export default {
    getPatients,
    addPatient,
    findById,
    addEntry
};