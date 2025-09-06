import {Appointment} from "@src/domain/entities/Appointment";
import {InsuredId} from "@src/domain/value-objects/InsuredId";
import {CountryISO} from "@src/domain/value-objects/CountryISO";
import {AppointmentStatus} from "@src/domain/value-objects/AppointmentStatus";
import {v4 as uuidv4} from 'uuid';

describe("Appointment Entity", () => {

    let appointmentId: string;
    beforeEach(() => {
        appointmentId = uuidv4();
    });

    test("Debe lanzar un error cuando insuredId es inválido", () => {
        expect(() => new Appointment({
            id: appointmentId,
            insuredId: new InsuredId("AB123"),
            scheduleId: 200,
            countryISO: new CountryISO("CL"),
            status: AppointmentStatus.PENDING,
            createdAt: new Date("2025-04-02T08:30:00Z"),
            updatedAt: new Date("2025-04-02T09:00:00Z"),
        })).toThrow("Invalid insured ID. It must be a 5-digit string.");
    });

    test("Debe lanzar un error cuando countryISO es inválido", () => {
        expect(() => new Appointment({
            id: appointmentId,
            insuredId: new InsuredId("00001"),
            scheduleId: 200,
            countryISO: new CountryISO("AR"),
            status: AppointmentStatus.PENDING,
            createdAt: new Date("2025-04-02T08:30:00Z"),
            updatedAt: new Date("2025-04-02T09:00:00Z"),
        })).toThrow("Invalid country ISO. It must be either \"PE\" or \"CL\".");
    });

    test("Debe crear correctamente una cita válida", () => {
        const appointment = new Appointment({
            id: appointmentId,
            insuredId: new InsuredId("00001"),
            scheduleId: 100,
            countryISO: new CountryISO("PE"),
            status: AppointmentStatus.PENDING,
            createdAt: new Date("2025-04-02T08:30:00Z"),
            updatedAt: new Date("2025-04-02T09:00:00Z"),
        });
        expect(appointment).toBeDefined();
        expect(appointment.id).toBe(appointmentId);
    });
});
