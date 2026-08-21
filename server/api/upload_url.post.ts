import { createPresignedPost } from '@aws-sdk/s3-presigned-post'
import { randomUUID } from 'node:crypto'

const schema = z.strictObject({
	filename: z.string().nonempty().max(GP.MAX_FILE_NAME_LENGTH),
	contentType: z.string().nonempty().max(GP.MAX_FILE_CONTENT_TYPE_LENGTH),
	fileSize: z.number().int().max(GP.MAX_FILE_SIZE)
})

export default defineEventHandler(async event => {
	const { req, res } = modifyH3(event)

	try {
		const { data: body, error: validationError } = schema.safeParse(
			await req.parseBody()
		)
		if (validationError) {
			return res.setStatus(400).send({
				status: 'validation_error',
				error: validationError.issues
			})
		}

		const key = `${GP.BATCH}/${randomUUID()}`
		const { url, fields } = await createPresignedPost(s3, {
			Bucket: GP.DB_AND_BUCKET_NAME,
			Key: key,
			Fields: {
				'Content-Type': body.contentType
			},
			Expires: GP.FILE_UPLOAD_URL_AGE,
			Conditions: [
				['content-length-range', body.fileSize, body.fileSize],
				['eq', '$Content-Type', body.contentType]
			]
		})

		const _id = new mongo.ObjectId()
		await mongo.dbs.createdLinks.insertOne({
			_id,
			key,
			batch: GP.BATCH,
			originalName: body.filename,
			mimeType: body.contentType,
			size: body.fileSize,
			expiryTS: Date.now() + (GP.FILE_UPLOAD_URL_AGE + GP.TIME_BUFFER) * 1000
		})

		return res.send({ status: 'success', data: { url, fields, _id } })
	} catch (e) {
		console.error(e)
		return res.sendStatus(500)
	}
})
