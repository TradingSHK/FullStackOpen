import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Patient, Entry, NewEntry, Diagnosis } from "../../types";
import patientService from "../../services/patients";
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import MedicationIcon from '@mui/icons-material/Medication';
import WorkIcon from '@mui/icons-material/Work';
import FavoriteIcon from '@mui/icons-material/Favorite';
import AddEntryForm from "./AddEntryForm";
import axios from "axios";
import diagnosisService from '../../services/diagnosis';
import { Button } from "@mui/material";

const healthCheckColors = {
  0: "green",
  1: "yellowgreen",
  2: "orange",
  3: "red",
} as const;

interface Dictionary<T> {
    [Key: string]: T;
}

const PatientDetailsPage = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const [patient, setPatient] = useState<Patient>();
  const [error, setError] = useState<string>();
  const [diagnosisDetails, setDiagnosisDetails] =
  useState<Dictionary<string>>({});
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([])
  const [showAddEntryForm, setShowAddEntryForm] = useState(false);

useEffect(() => {
  if (!patientId) {
    return;
  }

  let cancelled = false;

  const loadDetails = async () => {
    try {
      const [patientDetails, allDiagnosisDetails] = await Promise.all([
        patientService.getDetails(patientId),
        patientService.getAllDiagnosisDetails(),
      ]);

      if (cancelled) return;

      setPatient(patientDetails);
      setDiagnosisDetails(
        Object.fromEntries(
          allDiagnosisDetails.map(({ code, name }) => [code, name] as const)
        )
      );
    } catch (e: unknown) {
      if (cancelled) return;

      console.error("Failed to load patient details", e);
      setError("Failed to load patient details.");
    }
  };

  const fetchDiagnoses = async () => {
    const diagnoses = await diagnosisService.getAll();
    setDiagnoses(diagnoses);
  };

  void loadDetails();
  void fetchDiagnoses();

  return () => {
    cancelled = true;
  };
}, [patientId]);

  if (error) {
    return <p>{error}</p>;
  }

  if (!patient) {
    return <p>Loading patient details...</p>;
  }

  const EntryDetails = ({ entry }: { entry: Entry}) => {
    switch(entry.type) {
      case "HealthCheck":
        return <p>{entry.date} <MedicationIcon/> <FavoriteIcon sx={{ color: healthCheckColors[entry.healthCheckRating] }}/></p>
      case "Hospital":
        return <p>{entry.date} <LocalHospitalIcon/> Discharge: {entry.discharge.date} - {entry.discharge.criteria}</p>
      case "OccupationalHealthcare":
        return <p>{entry.date} <WorkIcon/> {entry.employerName}</p>
      default:
        return "";
    }
  }

  const submitNewEntry = async (values: NewEntry) => {
    try {
      const entry = await patientService.createEntry(patient.id, values);
      setPatient(current =>
        current ? { ...current, entries: [...current.entries, entry] } : current
      );
      setShowAddEntryForm(false);
    } catch (e: unknown) {
      if (axios.isAxiosError(e)) {
        if (e?.response?.data && typeof e?.response?.data === "string") {
          const message = e.response.data.replace('Something went wrong. Error: ', '');
          console.error(message);
          setError(message);
        } else {
          setError("Unrecognized axios error");
        }
      } else {
        console.error("Unknown error", e);
        setError("Unknown error");
      }
    }
  }

  return (
    <div>
      <h1>{patient.name}</h1>
      <p>SSN: {patient.ssn}</p>
      <p>Gender: {patient.gender}</p>
      <p>Occupation: {patient.occupation}</p>
      <p>date of birth: {patient.dateOfBirth}</p>
      <h2>entries</h2>
      {patient.entries.map(entry => (
        <>
          <EntryDetails entry={entry}/>
          <ul>
            <li>{entry.description}</li>
            <li>diagnosed by: {entry.specialist}</li>
            {entry.diagnosisCodes?.map(code => (
              <li key={code}>
                {diagnosisDetails[code] ? `${code}: ${diagnosisDetails[code]}` : code}
              </li>
            ))}
          </ul>
        </>
      ))}
      <Button
        variant="contained"
        onClick={() => setShowAddEntryForm(showing => !showing)}
      >
        {showAddEntryForm ? "Close Entry Form" : "Add New Entry"}
      </Button>
      {showAddEntryForm && (
        <AddEntryForm onSubmit={submitNewEntry} diagnoses={diagnoses}/>
      )}
    </div>
  );
};

export default PatientDetailsPage;