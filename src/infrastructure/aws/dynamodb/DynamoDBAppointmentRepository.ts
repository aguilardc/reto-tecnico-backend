import {DynamoDB} from 'aws-sdk';
import {Appointment} from '@src/domain/entities/Appointment';
import {InsuredId} from '@src/domain/value-objects/InsuredId';
import {AppointmentRepositoryDynamo} from "@src/domain/interfaces/repositories/AppointmentRepositoryDynamo";

export class DynamoDBAppointmentRepository implements AppointmentRepositoryDynamo {
    private readonly dynamoDb: DynamoDB.DocumentClient;
    private readonly tableName: string;

    constructor(dynamoDb?: DynamoDB.DocumentClient) {
        this.dynamoDb = dynamoDb || new DynamoDB.DocumentClient({
            region: process.env.AWS_REGION || 'us-east-1',
        });
        this.tableName = process.env.DYNAMODB_TABLE || '';

        if (!this.tableName) {
            throw new Error("DYNAMODB_TABLE is not defined in environment variables.");
        }
    }

    async save(appointment: Appointment): Promise<void> {
        const params = {
            TableName: this.tableName,
            Item: {
                id: appointment.id,
                insuredId: appointment.insuredId.toString(),
                scheduleId: appointment.scheduleId,
                countryISO: appointment.countryISO?.toString(),
                status: appointment.status,
                createdAt: appointment.createdAt.toISOString(),
                updatedAt: appointment.updatedAt.toISOString()
            }
        };

        await this.dynamoDb.put(params).promise();
    }

    async update(appointment: Appointment): Promise<void> {
        const params = {
            TableName: this.tableName,
            Key: {id: appointment.id},
            UpdateExpression: 'set #status = :status, updatedAt = :updatedAt',
            ExpressionAttributeNames: {'#status': 'status'},
            ExpressionAttributeValues: {
                ':status': appointment.status,
                ':updatedAt': appointment.updatedAt.toISOString()
            }
        };

        await this.dynamoDb.update(params).promise();
    }

    async findById(id: string): Promise<Appointment | null> {
        const params = {
            TableName: this.tableName,
            Key: {id}
        };

        const result = await this.dynamoDb.get(params).promise();

        if (!result.Item) {
            return null;
        }

        return this.mapToDomain(result.Item);
    }

    async findByInsuredId(insuredId: InsuredId): Promise<Appointment[]> {
        const params = {
            TableName: this.tableName,
            IndexName: 'InsuredIdIndex',
            KeyConditionExpression: 'insuredId = :insuredId',
            ExpressionAttributeValues: {
                ':insuredId': insuredId.toString()
            }
        };

        const result = await this.dynamoDb.query(params).promise();

        return (result.Items || []).map(item => this.mapToDomain(item));
    }

    private mapToDomain(item: any): Appointment {
        return new Appointment({
            id: item.id?.S ?? item.id,  // ✅ EXTRAE EL STRING DEL OBJETO
            insuredId: new InsuredId(item.insuredId?.S ?? item.insuredId),
            scheduleId: item.scheduleId?.N ?? item.scheduleId,
            countryISO: item.countryISO?.S ?? item.countryISO,
            status: item.status?.S ?? item.status,
            createdAt: item.createdAt?.S ?? item.createdAt,
            updatedAt: item.updatedAt?.S ?? item.updatedAt,
        });
    }
}