import patients from "../../data/PatientsEntries.ts";
import { type NonSSNPatient, type NewPatient, type Patient, type NewEntry, type Entry } from "../types.ts";
import { v1 as uuid } from 'uuid';

const getPatients = (): NonSSNPatient[] => {
    return patients.map(({id, name, dateOfBirth, gender, occupation}) => ({
        id,
        name,
        dateOfBirth,
        gender,
        occupation
    }));
};

const findById = (id: string): NonSSNPatient | undefined => {
    const patient = patients.find(p => p.id === id);
    return patient;
};

const addPatient = (patient: NewPatient): Patient => {
    const newPatient = {
        id: uuid(),
        entries: [],
        ...patient
    };

    patients.push(newPatient);
    return newPatient;
};

const addEntry = (patientId: string, entry: NewEntry) => {
    const patient = patients.find(p => p.id === patientId);
    if (!patient) {
        return undefined;
    }
    const newEntry: Entry = {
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