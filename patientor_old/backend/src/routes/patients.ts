import express, { type Request, type Response } from 'express';
import { z } from 'zod';
import type { HealthCheckEntry, NewPatient, NonSSNPatient, Patient } from '../types.ts';
import patientService from '../services/patientService.ts';
import { errorMiddleware, newPatientParser } from '../middleware.ts';

const router = express.Router();

router.get("/", (_req, res: Response<NonSSNPatient[]>) => {
    res.send(patientService.getPatients());
});

router.get("/:id", (req: Request<{ id: string }>, res: Response<Patient>) => {
    const patient = patientService.findById(req.params.id);

    if(patient) {
        res.send(patient);
    } else {
        res.sendStatus(404);
    }
});

router.post("/", newPatientParser, (req: Request<unknown, unknown, NewPatient>, res: Response<Patient>)=> {
    const addedEntry = patientService.addPatient(req.body);
    res.json(addedEntry);
});

const healthCheckEntrySchema = z.object({
    date: z.iso.date(),
    description: z.string(),
    specialist: z.string(),
    type: z.literal("HealthCheck"),
    healthCheckRating: z.number().int().min(0).max(3)
});

router.post("/:id/entries", (req: Request<{ id: string }, unknown, unknown>, res: Response<HealthCheckEntry | { error: string }>) => {
    const parsedEntry = healthCheckEntrySchema.safeParse(req.body);
    if (!parsedEntry.success) {
        res.status(400).send({ error: "Invalid entry" });
        return;
    }

    const entry = patientService.addEntry(req.params.id, parsedEntry.data);
    if (!entry) {
        res.status(404).send({ error: "Patient not found" });
        return;
    }

    res.json(entry);
});

router.use(errorMiddleware);

export default router;