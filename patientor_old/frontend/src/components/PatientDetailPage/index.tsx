import { useEffect, useState } from "react";
import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from "@mui/material";
import { useParams } from "react-router-dom";

import { Patient } from "../../types";
import patientService from "../../services/patients";

type PatientLoadState =
  | { id: string; patient: Patient }
  | { id: string; error: string };

const PatientDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<PatientLoadState>();
  const [modalOpen, setModalOpen] = useState(false);
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [specialist, setSpecialist] = useState("");
  const [entryError, setEntryError] = useState<string>();

  useEffect(() => {
    if (!id) {
      return;
    }

    let active = true;

    patientService.getById(id)
      .then((loadedPatient) => {
        if (active) {
          setResult({ id, patient: loadedPatient });
        }
      })
      .catch((loadError: unknown) => {
        console.error("Failed to load patient", loadError);
        if (active) {
          setResult({ id, error: "Unable to load patient" });
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (!id) {
    return <Alert severity="error">Patient ID is missing</Alert>;
  }

  if (!result || result.id !== id) {
    return <CircularProgress aria-label="Loading patient" />;
  }

  if ("error" in result) {
    return <Alert severity="error">{result.error}</Alert>;
  }

  const { patient } = result;

  const addEntry = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!id) {
      return;
    }

    try {
      const entry = await patientService.addEntry(id, {
        date,
        description,
        specialist,
        type: "HealthCheck",
        healthCheckRating: 0
      });
      setResult({
        id,
        patient: {
          ...patient,
          entries: patient.entries.concat(entry)
        }
      });
      setModalOpen(false);
      setDate("");
      setDescription("");
      setSpecialist("");
      setEntryError(undefined);
    } catch (error: unknown) {
      console.error("Failed to add entry", error);
      setEntryError("Unable to add entry");
    }
  };

  return (
    <Box>
      <Typography variant="h4" component="h1">
        {patient.name}
      </Typography>
      {patient.ssn && <Typography>SSN: {patient.ssn}</Typography>}
      {patient.dateOfBirth && <Typography>Date of birth: {patient.dateOfBirth}</Typography>}
      <Typography>Occupation: {patient.occupation}</Typography>
      <Typography>Gender: {patient.gender}</Typography>

      <Typography variant="h5" sx={{ marginTop: 2 }}>Entries</Typography>
      {patient.entries.map((entry) => (
        <Box key={entry.id} sx={{ marginTop: 1 }}>
          <Typography>
            {entry.date} {entry.description}
          </Typography>
        </Box>
      ))}

      <Button sx={{ marginTop: 2 }} variant="contained" onClick={() => setModalOpen(true)}>
        Add New Entry
      </Button>

      <Dialog open={modalOpen} onClose={() => setModalOpen(false)}>
        <DialogTitle>Add a new entry</DialogTitle>
        <DialogContent>
          {entryError && <Alert severity="error">{entryError}</Alert>}
          <Box component="form" onSubmit={addEntry} sx={{ display: "flex", flexDirection: "column", gap: 2, marginTop: 1 }}>
            <TextField label="Date" value={date} onChange={(event) => setDate(event.target.value)} required />
            <TextField label="Description" value={description} onChange={(event) => setDescription(event.target.value)} required />
            <TextField label="Specialist" value={specialist} onChange={(event) => setSpecialist(event.target.value)} required />
            <DialogActions>
              <Button onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit">Add</Button>
            </DialogActions>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default PatientDetailPage;
