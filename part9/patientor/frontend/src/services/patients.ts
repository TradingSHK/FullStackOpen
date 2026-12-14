import axios from "axios";
import { Diagnosis, Entry, NewEntry, Patient, PatientFormValues } from "../types";

import { apiBaseUrl } from "../constants";

const getAll = async () => {
  const { data } = await axios.get<Patient[]>(
    `${apiBaseUrl}/patients`
  );

  return data;
};

const getDetails = async (patientId: string) => {
  const { data } = await axios.get<Patient>(`${apiBaseUrl}/patients/${patientId}`);
  return data;
}

const create = async (object: PatientFormValues) => {
  const { data } = await axios.post<Patient>(
    `${apiBaseUrl}/patients`,
    object
  );

  return data;
};

const getAllDiagnosisDetails = async() => {
  const { data } = await axios.get<Diagnosis[]>(`${apiBaseUrl}/diagnoses`);
  return data;
}

const createEntry = async(patientId: string, values: NewEntry) => {
  const { data } = await axios.post<Entry>(`${apiBaseUrl}/patients/${patientId}/entries`, values);
  return data;
}

export default {
  getAll, create, getDetails, getAllDiagnosisDetails, createEntry
};

