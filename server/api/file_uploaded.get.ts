import { HeadObjectCommand } from '@aws-sdk/client-s3'

const schema = z.strictObject({
	_id: z.string().refine(id => mongo.ObjectId.isValid(id))
})

export default defineEventHandler(async event => {
	const { req, res } = modifyH3(event)

	try {
		const { data: query, error: validationError } = schema.safeParse(
			req.getQuery()
		)
		if (validationError) {
			return res.setStatus(400).send({
				status: 'validation_error',
				error: validationError.issues
			})
		}

		const currentTime = Date.now()
		const data = await mongo.dbs.createdLinks.findOneAndDelete({
			_id: new mongo.ObjectId(query._id),
			batch: GP.BATCH
		})
		if (!data) throw new Error('File not found in created links')

		const fileInfo = await s3.send(
			new HeadObjectCommand({
				Bucket: GP.DB_AND_BUCKET_NAME,
				Key: data.key
			})
		)

		if (
			fileInfo.ContentLength !== data.size ||
			fileInfo.ContentType !== data.mimeType
		) {
			throw new Error('File metadata does not match')
		}

		await mongo.dbs.files.insertOne({
			_id: new mongo.ObjectId(),
			key: data.key,
			batch: GP.BATCH,
			originalName: data.originalName,
			mimeType: data.mimeType,
			size: data.size,
			uploadTS: currentTime
		})

		return res.send({ status: 'success' })
	} catch (e) {
		console.error(e)
		return res.sendStatus(500)
	}
})
