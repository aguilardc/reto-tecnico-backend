import {CountryISO} from "@src/domain/value-objects/CountryISO";

describe("DynamoDBAppointmentRepository", () => {
    test("Debe lanzar un error si el country ISO no es PE o CL", () => {
        expect(() => new CountryISO("AR")).toThrow("Invalid country ISO. It must be either \"PE\" or \"CL\".");
        expect(() => new CountryISO("")).toThrow("Invalid country ISO. It must be either \"PE\" or \"CL\".");
    });
});
