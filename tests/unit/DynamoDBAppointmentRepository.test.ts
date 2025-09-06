import {DynamoDBAppointmentRepository} from "@src/infrastructure/aws/dynamodb/DynamoDBAppointmentRepository";
import {InsuredId} from "@src/domain/value-objects/InsuredId";
import {CountryISO} from "@src/domain/value-objects/CountryISO";
import {AppointmentStatus} from "@src/domain/value-objects/AppointmentStatus";
import {Appointment} from "@src/domain/entities/Appointment";
import {DynamoDB} from 'aws-sdk';

jest.mock("aws-sdk", () => {
    const mockPut = jest.fn().mockReturnValue({promise: jest.fn().mockResolvedValue({})});
    const mockUpdate = jest.fn().mockReturnValue({promise: jest.fn().mockResolvedValue({})});
    const mockGet = jest.fn().mockReturnValue({
        promise: jest.fn().mockResolvedValue({
            Item: {
                id: "2342bd64-6df1-4769-96d3-65fd99298919",
                insuredId: "12345",
                scheduleId: 200,
                countryISO: "PE",
                status: "PENDING",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        })
    });
    const mockQuery = jest.fn().mockReturnValue({
        promise: jest.fn().mockResolvedValue({
            Items: [
                {
                    id: "2342bd64-6df1-4769-96d3-65fd99298919",
                    insuredId: "12345",
                    scheduleId: 200,
                    countryISO: "PE",
                    status: "PENDING",
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            ]
        })
    });

    return {
        DynamoDB: {
            DocumentClient: jest.fn(() => ({
                put: mockPut,
                get: mockGet,
                update: mockUpdate,
                query: mockQuery,
            })),
        }
    }
});

describe("DynamoDBAppointmentRepository", () => {
    let repository: DynamoDBAppointmentRepository;
    let mockDynamoDB: jest.Mocked<DynamoDB.DocumentClient>;

    beforeEach(() => {
        mockDynamoDB = new DynamoDB.DocumentClient() as jest.Mocked<DynamoDB.DocumentClient>;
        repository = new DynamoDBAppointmentRepository(mockDynamoDB);
    });

    test("Debe guardar una cita en DynamoDB", async () => {
        await expect(repository.save(new Appointment({
            id: "2342bd64-6df1-4769-96d3-65fd99298919",
            insuredId: new InsuredId("12345"),
            scheduleId: 200,
            countryISO: new CountryISO("PE"),
            status: AppointmentStatus.PENDING
        }))).resolves.not.toThrow();

        expect(mockDynamoDB.put).toHaveBeenCalledWith(expect.objectContaining({
            TableName: expect.any(String),
            Item: expect.objectContaining({id: "2342bd64-6df1-4769-96d3-65fd99298919"})
        }));
    });

    test("Debe manejar errores al guardar en DynamoDB", async () => {
        mockDynamoDB.put.mockReturnValue({
            promise: jest.fn().mockRejectedValue(new Error("DynamoDB error"))
        } as any);

        await expect(repository.save(new Appointment({
            id: "2342bd64-6df1-4769-96d3-65fd99298919",
            insuredId: new InsuredId("12345"),
            scheduleId: 200,
            countryISO: new CountryISO("PE"),
            status: AppointmentStatus.PENDING
        }))).rejects.toThrow("DynamoDB error");
    })

    test("Debe actualizar una cita en DynamoDB", async () => {
        await expect(repository.update(new Appointment({
            id: "2342bd64-6df1-4769-96d3-65fd99298919",
            insuredId: new InsuredId("12345"),
            scheduleId: 200,
            countryISO: new CountryISO("PE"),
            status: AppointmentStatus.COMPLETED
        }))).resolves.not.toThrow();

        expect(mockDynamoDB.update).toHaveBeenCalled();
    });

    test("Debe manejar errores al actualizar en DynamoDB", async () => {
        mockDynamoDB.update.mockReturnValue({
            promise: jest.fn().mockRejectedValue(new Error("Update Error"))
        } as any);

        await expect(repository.update(new Appointment({
            id: "2342bd64-6df1-4769-96d3-65fd99298919",
            insuredId: new InsuredId("12345"),
            scheduleId: 200,
            countryISO: new CountryISO("PE"),
            status: AppointmentStatus.COMPLETED
        }))).rejects.toThrow("Update Error");
    });

    test("Debe encontrar una cita por ID", async () => {
        const result = await repository.findById("2342bd64-6df1-4769-96d3-65fd99298919");
        expect(result).not.toBeNull();
        expect(result?.id).toBe("2342bd64-6df1-4769-96d3-65fd99298919");
    });

    test("Debe manejar caso en el que findById no encuentra datos", async () => {
        mockDynamoDB.get.mockReturnValue({
            promise: jest.fn().mockResolvedValue({})
        } as any);

        const result = await repository.findById("not-exist");
        expect(result).toBeNull();
    });

    test("Debe manejar errores en findById", async () => {
        mockDynamoDB.get.mockReturnValue({
            promise: jest.fn().mockRejectedValue(new Error("Get Error"))
        } as any);

        await expect(repository.findById("123")).rejects.toThrow("Get Error");
    });

    test("Debe encontrar citas por insuredId", async () => {
        const result = await repository.findByInsuredId(new InsuredId("12345"));
        expect(result).toHaveLength(1);
        expect(result[0].insuredId.toString()).toBe("12345");
    });

    test("Debe manejar errores en findByInsuredId", async () => {
        mockDynamoDB.query.mockReturnValue({
            promise: jest.fn().mockRejectedValue(new Error("Query Error"))
        } as any);

        await expect(repository.findByInsuredId(new InsuredId("12345"))).rejects.toThrow("Query Error");
    });
});
