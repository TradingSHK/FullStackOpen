import { useState, SyntheticEvent } from "react";
import { TextField, Grid, Button, InputLabel, Select, MenuItem, OutlinedInput, SelectChangeEvent } from "@mui/material";
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { NewEntry, HealthCheckRating, Diagnosis } from "../../types";
import dayjs from "dayjs";


interface Props {
    onSubmit: (values: NewEntry) => void;
    diagnoses: Diagnosis[]
}

const AddEntryForm = ({onSubmit, diagnoses}: Props)=> {
    let today = new Date()
    const [date, setDate] = useState(today);
    const [description, setDescription] = useState("");
    const [specialist, setSpecialist] = useState("");
    const [healthCheckRating, setHealthCheckRating] = useState<HealthCheckRating>(0);
    const [diagnosisCodes, setDiagnosisCodes] = useState<string[]>([]);
    const [type, setType] = useState<
        "HealthCheck" | "OccupationalHealthcare" | "Hospital"
    >("HealthCheck");
    const [employerName, setEmployerName] = useState("")
    const [sickLeaveStartDate, setSickLeaveStartDate] = useState("");
    const [sickLeaveEndDate, setSickLeaveEndDate] = useState("");
    const [dischargeDate, setDischargeDate] = useState("")
    const [dischargeCriteria, setDischargeCriteria] = useState("")

    const addEntry = (event: SyntheticEvent) => {
        event.preventDefault();
        switch (type) {
            case "HealthCheck":
                onSubmit({
                type: "HealthCheck",
                date: date.toString(),
                description,
                specialist,
                healthCheckRating,
                diagnosisCodes
            });
            break;
            case "OccupationalHealthcare":
                const sickLeave = {
                    startDate: sickLeaveStartDate,
                    endDate: sickLeaveEndDate
                }
                onSubmit({
                    type:"OccupationalHealthcare",
                    date: date.toString(),
                    description,
                    specialist,
                    diagnosisCodes,
                    employerName,
                    sickLeave
                });
                break;
            case "Hospital":
                const discharge = {
                    date: dischargeDate,
                    criteria: dischargeCriteria
                }
                onSubmit({
                    type: "Hospital",
                    date: date.toString(),
                    description,
                    specialist,
                    diagnosisCodes,
                    discharge                    
                })
                break;
            default:
                break;
        }
        
        onCancel();
    };

    const onCancel = () => {
        setDate(today);
        setDescription("");
        setSpecialist("");
        setHealthCheckRating(0);
        setDiagnosisCodes([]);
        setSickLeaveStartDate("");
        setSickLeaveEndDate("");
        setDischargeDate("");
        setDischargeCriteria("");
    }

    const handleDiagnosisCodeSelection = (event: SelectChangeEvent<typeof diagnosisCodes>) => {
        const {
        target: { value },
        } = event;
        setDiagnosisCodes(
        // On autofill we get a stringified value.
        typeof value === 'string' ? value.split(',') : value,
        );
    };
    
    return(
        <div>
            <form onSubmit={addEntry}>
                <InputLabel id="select-type">Type</InputLabel>
                <Select
                    labelId="select-type"
                    id="select-type"
                    value={type}
                    label="Type"
                    fullWidth
                    onChange={({ target }) => setType(target.value)}
                >
                    <MenuItem value={"HealthCheck"}>Health Check</MenuItem>
                    <MenuItem value={"OccupationalHealthcare"}>Occupational Healthcare</MenuItem>
                    <MenuItem value={"Hospital"}>Hospital</MenuItem>
                </Select>
                <TextField
                    label="Date"
                    type="date"
                    value={dayjs(date).format("YYYY-MM-DD")}
                    onChange={({ target }) => setDate(dayjs(target.value).toDate())}
                    slotProps={{ inputLabel: { shrink: true } }}
                    fullWidth
                />
                <TextField
                    label="Description"
                    fullWidth
                    value={description}
                    onChange={({ target }) => setDescription(target.value)}
                />
                <TextField
                    label="Specialist"
                    fullWidth
                    value={specialist}
                    onChange={({ target }) => setSpecialist(target.value)}
                />
                {type==="HealthCheck" && (
                    <Select
                        labelId="select-health-rating"
                        id="select-type"
                        value={healthCheckRating}
                        label="Type"
                        onChange={({ target }) => setHealthCheckRating(target.value)}
                    >
                    <MenuItem value={0}>0 - Healthy</MenuItem>
                    <MenuItem value={1}>1 - Low Risk</MenuItem>
                    <MenuItem value={2}>2 - High Risk</MenuItem>
                    <MenuItem value={3}>3 - Critical Risk</MenuItem>
                    </Select>
                )}
                {type==="OccupationalHealthcare" && (
                    <TextField
                        label="EmployerName"
                        fullWidth
                        value={employerName}
                        onChange={({ target }) => setEmployerName(target.value)}
                    />)}
                {type==="OccupationalHealthcare" && (
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker label="Sick Leave Start Date" value={dayjs(date)} onChange={(target) => {
                        if (target) {
                            setDate(target.toDate());
                        }
                    }}/>
                    </LocalizationProvider>
                )}
                {type==="OccupationalHealthcare" && (
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker label="Sick Leave End Date" value={dayjs(date)} onChange={(target) => {
                            if (target) {
                                setDate(target.toDate());
                            }
                        }}/>
                    </LocalizationProvider>
                )}
                {type==="Hospital" && (
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker label="Discharge Date" value={dayjs(date)} onChange={(target) => {
                            if (target) {
                                setDate(target.toDate());
                            }
                        }}/>
                    </LocalizationProvider>
                )}
                {type==="Hospital" && (
                    <TextField
                        label="DischargeCriteria"
                        fullWidth
                        value={dischargeCriteria}
                        onChange={({ target }) => setDischargeCriteria(target.value)}
                    />)}
                <InputLabel id="diagnosis-codes">Diagnosis Codes</InputLabel>
                <Select
                    labelId="diagnosis-codes"
                    label="Diagnosis Codes"
                    multiple
                    value={diagnosisCodes}
                    renderValue={(selected) => selected.join(", ")}
                    input={<OutlinedInput label="Name" />}
                    onChange={handleDiagnosisCodeSelection}
                    fullWidth
                >
                    {diagnoses.map(entry => (
                        <MenuItem 
                            key={entry.name}
                            value={entry.code}
                        >
                            {`${entry.code} - ${entry.name}`}
                        </MenuItem>
                    ))}
                </Select>

                <Grid container justifyContent="space-between" sx={{ marginTop: 2 }}>
                    <Grid size="auto">
                        <Button
                        color="secondary"
                        variant="contained"
                        type="button"
                        onClick={onCancel}
                        >
                        Cancel
                        </Button>
                    </Grid>
                    <Grid size="auto">
                        <Button
                        type="submit"
                        variant="contained"
                        >
                        Add
                        </Button>
                    </Grid>
                </Grid>
            </form>
        </div>
    );
};

export default AddEntryForm;