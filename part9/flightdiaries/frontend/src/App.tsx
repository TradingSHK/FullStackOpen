import { useEffect, useState } from "react";
import { Visibility, type DiaryEntry, Weather } from "../../backend/src/types";
import diaryService from "./diaryService";
import {
  Alert,
  Button,
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  Radio,
  RadioGroup,
  TextField,
} from "@mui/material";
import { isAxiosError } from "axios";

const App = () => {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [date, setDate] = useState('');
  const [visibility, setVisibility] = useState<Visibility>()
  const [weather, setWeather] = useState<Weather>();
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<string[]>([])

  useEffect(() => {
    diaryService.getAll().then(initialEntries => {
      setEntries(initialEntries);
    })
  }, [])

  const diaryCreation = async (event: React.SyntheticEvent) => {
    setErrors([])
    event.preventDefault();
    try {
      await diaryService.create({date: date, visibility: visibility as Visibility, weather: weather as Weather, comment: comment})
      .then(returnedEntry => {
        setEntries(entries.concat(returnedEntry as DiaryEntry))
      });
    } catch (error) {
      if (isAxiosError<{ error: { message: string; path: (string | number)[] }[] }>(error)) {
        const errorResponse = error.response?.data.error ?? [];
        setErrors(errorResponse.map(issue => {
          const path = issue.path.join(".");
          return path ? `${path}: ${issue.message}` : issue.message;
        }));
      }
    }
    
    setDate('');
    setVisibility(undefined);
    setWeather(undefined);
    setComment('');
  }

  return (
    <div>
      <form onSubmit={diaryCreation}>
        <h3>Add a new entry</h3>

        {errors.length > 0 && (
          <Alert severity="error">
            <ul style={{ margin: 0, paddingLeft: "1.25rem" }}>
              {errors.map((message, index) => (
                <li key={`${message}-${index}`}>{message}</li>
              ))}
            </ul>
          </Alert>
        )}

        <TextField type="date" value={date} onChange={({target}) => setDate(target.value)} />
        <FormControl>
          <FormLabel id="visibility-label">Visibility</FormLabel>
          <RadioGroup
            aria-labelledby="visibility-label"
            value={visibility ?? ""}
            onChange={({ target }) => setVisibility(target.value as Visibility)}
          >
            {Object.values(Visibility).map((option) => (
              <FormControlLabel
                key={option}
                value={option}
                control={<Radio />}
                label={option}
              />
            ))}
          </RadioGroup>
        </FormControl>
        <FormControl>
          <FormLabel id="weather-label">Weather</FormLabel>
          <RadioGroup
            aria-labelledby="weather-label"
            value={weather ?? ""}
            onChange={({ target }) => setWeather(target.value as Weather)}
          >
            {Object.values(Weather).map((option) => (
              <FormControlLabel
                key={option}
                value={option}
                control={<Radio />}
                label={option}
              />
            ))}
          </RadioGroup>
        </FormControl>
        <TextField label="Comment" placeholder="Comment" value={comment} onChange={({target}) => setComment(target.value)} />
        <Grid container sx={{ marginTop: 2, justifyContent: "space-between" }}>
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
      <ul>
        {entries.map(entry => 
          <>
            <p><b>{entry.date}</b></p>
            <ul>
              <p>visibility: {entry.visibility}</p>
              <p>weather: {entry.weather}</p>
            </ul>
          </>
        )}
      </ul>
    </div>
  )
}

export default App