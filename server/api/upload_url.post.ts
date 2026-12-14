import { PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { randomUUID } from 'node:crypto'

const schema = z.strictObject({
	filename: z.string().nonempty().max(GP.MAX_FILE_NAME_LENGTH),
	contentType: z.string().nonempty().max(GP.MAX_FILE_CONTENT_TYPE_LENGTH),
	fileSize: z.number().int().max(GP.MAX_FILE_SIZE)
})

export default defineEventHandler(async event => {
	const { req, res } = modifyH3(event)

	try {
		const authData = await auth(event)
		if (!authData) return res.sendStatus(401)
		if (authData.type !== 'batch') return res.sendStatus(403)

		const { data: body, error: validationError } = schema.safeParse(
			await req.parseBody()
		)
		if (validationError) {
			return res.setStatus(400).send({
				status: 'validation_error',
				error: validationError.issues
			})
		}

		const key = `${authData.batch}/${randomUUID()}`
		const command = new PutObjectCommand({
			Bucket: GP.DB_AND_BUCKET_NAME,
			Key: key,
			ContentType: body.contentType,
			ContentLength: body.fileSize
		})

		const url = await getSignedUrl(s3, command, {
			expiresIn: GP.FILE_UPLOAD_URL_AGE,
			signableHeaders: new Set(['content-type'])
		})

		const _id = new mongo.ObjectId()
		const timestamp = Date.now()
		await mongo.dbs.createdLinks.insertOne({
			_id,
			key,
			batch: authData.batch,
			originalName: body.filename,
			mimeType: body.contentType,
			size: body.fileSize,
			creationTS: timestamp,
			expiryTS: timestamp + (GP.FILE_UPLOAD_URL_AGE + GP.TIME_BUFFER) * 1000
		})

		return res.send({ status: 'success', data: { url, _id } })
	} catch (e) {
		console.error(e)
		return res.sendStatus(500)
	}
})
