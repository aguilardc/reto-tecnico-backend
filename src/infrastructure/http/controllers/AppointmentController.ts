import {APIGatewayProxyEvent, APIGatewayProxyResult} from "aws-lambda";
import {CreateAppointment} from "@src/application/use-cases/CreateAppointment";
import {GetAppointmentsByInsuredId} from "@src/application/use-cases/GetAppointmentsByInsuredId";


export class AppointmentController {

    constructor(
        private readonly createAppointment: CreateAppointment,
        private readonly getAppointmentsByInsuredId: GetAppointmentsByInsuredId
    ) {
    }

    /**
     * @swagger
     * /appointments:
     *   post:
     *     summary: Crea una nueva cita
     *     description: Programa una cita médica y la envía a procesamiento asíncrono.
     *     tags:
     *       - Appointments
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - insuredId
     *               - scheduleId
     *               - countryISO
     *             properties:
     *               insuredId:
     *                 type: string
     *                 description: Identificador del asegurado.
     *                 example: "00001"
     *               scheduleId:
     *                 type: integer
     *                 description: Identificador del horario de la cita.
     *                 example: 100
     *               countryISO:
     *                 type: string
     *                 enum: [PE, CL]
     *                 description: Código ISO del país.
     *                 example: "PE"
     *     responses:
     *       202:
     *         description: La cita se está procesando.
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 message:
     *                   type: string
     *                   example: "Appointment scheduling is in progress"
     *                 appointmentId:
     *                   type: string
     *                   example: 6f22656f-6f1f-4aa6-aad7-550d314dbc27
     *       400:
     *         description: Datos inválidos en la solicitud.
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 message:
     *                   type: string
     *                   example: "Missing required fields: insuredId, scheduleId, or countryISO"
     *       500:
     *         description: Error en el servidor.
     *         content:
     *           application/json:
     *              schema:
     *                  type: object
     *                  properties:
     *                      message:
     *                          type: string
     *                          example: "Error processing appointment request"
     */
    async create(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
        try {
            if (!event.body) {
                return {
                    statusCode: 400,
                    body: JSON.stringify({message: 'Request body is required'})
                };
            }

            const requestData = JSON.parse(event.body);

            // Validación de datos
            if (!requestData.insuredId || !requestData.scheduleId || !requestData.countryISO) {
                return {
                    statusCode: 400,
                    body: JSON.stringify({
                        message: 'Missing required fields: insuredId, scheduleId, or countryISO'
                    })
                };
            }

            // Caso de uso
            const result = await this.createAppointment.execute({
                insuredId: requestData.insuredId.toString(),
                scheduleId: requestData.scheduleId,
                countryISO: requestData.countryISO?.toString(),
            });

            return {
                statusCode: 202,
                body: JSON.stringify({
                    message: 'Appointment scheduling is in progress',
                    appointmentId: result.id
                })
            };
        } catch (error) {
            console.error('Error creating appointment', error);

            if ((error as Error).message.includes('Invalid insured ID')
                || (error as Error).message.includes('Invalid country ISO')) {
                return {
                    statusCode: 400,
                    body: JSON.stringify({message: (error as Error).message})
                };
            }

            return {
                statusCode: 500,
                body: JSON.stringify({
                    message: 'Error processing appointment request',
                    error: (error as Error).message
                })
            };
        }
    }

    /**
     * @swagger
     * /appointments/{insuredId}:
     *   get:
     *     summary: Obtiene citas por insuredId
     *     description: Devuelve la lista de citas asociadas a un asegurado.
     *     tags:
     *       - Appointments
     *     parameters:
     *       - name: insuredId
     *         in: path
     *         required: true
     *         schema:
     *           type: string
     *         description: Identificador del asegurado.
     *     responses:
     *       200:
     *         description: Lista de citas obtenida correctamente.
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 appointments:
     *                   type: array
     *                   items:
     *                     type: object
     *                     properties:
     *                       id:
     *                         type: string
     *                       insuredId:
     *                         type: string
     *                       scheduleId:
     *                         type: string
     *                       countryISO:
     *                         type: string
     *                       status:
     *                         type: string
     *                         enum: [PENDING, CONFIRMED, CANCELLED]
     *                       createdAt:
     *                         type: string
     *                         format: date-time
     *                       updatedAt:
     *                         type: string
     *                         format: date-time
     *       400:
     *         description: Falta el insuredId en la URL.
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 message:
     *                   type: string
     *                   example: "InsuredId is required"
     *       500:
     *         description: Error al obtener las citas.
     */
    async getByInsuredId(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
        try {
            const insuredId = event.pathParameters?.insuredId;

            if (!insuredId) {
                return {
                    statusCode: 400,
                    body: JSON.stringify({message: 'InsuredId is required'})
                };
            }

            const appointments = await this.getAppointmentsByInsuredId.execute(insuredId);

            return {
                statusCode: 200,
                body: JSON.stringify({
                    appointments: appointments.map((appointment) => ({
                        id: appointment.id,
                        insuredId: appointment.insuredId.toString(),
                        scheduleId: appointment.scheduleId,
                        countryISO: appointment.countryISO ? appointment.countryISO.toString() : "",
                        status: appointment.status,
                        createdAt: appointment.createdAt,
                        updatedAt: appointment.updatedAt
                    }))
                })
            };
        } catch (error) {
            console.error('Error getting appointments', error);

            return {
                statusCode: 500,
                body: JSON.stringify({
                    message: 'Error retrieving appointments',
                    error: (error as Error).message
                })
            };
        }
    }
}