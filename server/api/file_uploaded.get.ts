import { DeleteObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3'

const schema = z.strictObject({
	_id: z.string().refine(id => mongo.ObjectId.isValid(id))
})

export default defineEventHandler(async event => {
	const { req, res } = modifyH3(event)

	try {
		const authData = await auth(event)
		if (!authData) return res.sendStatus(401)
		if (authData.type !== 'batch') return res.sendStatus(403)

		const { data: query, error: validationError } = schema.safeParse(
			req.getQuery()
		)
		if (validationError) {
			return res.setStatus(400).send({
				status: 'validation_error',
				error: validationError.issues
			})
		}

		const data = await mongo.dbs.createdLinks.findOneAndDelete({
			_id: new mongo.ObjectId(query._id),
			batch: authData.batch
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
			await s3.send(
				new DeleteObjectCommand({
					Bucket: GP.DB_AND_BUCKET_NAME,
					Key: data.key
				})
			)
			throw new Error('File metadata does not match')
		}

		const currentTime = Date.now()
		await mongo.dbs.files.insertOne({
			_id: new mongo.ObjectId(),
			key: data.key,
			batch: authData.batch,
			originalName: data.originalName,
			mimeType: data.mimeType,
			size: data.size,
			uploadTS: currentTime
		})

		await sendTelegramMessage({
			text: [
				`File Uploaded: *${escapeTelegramMessage(data.originalName)}*`,
				`Size: *${escapeTelegramMessage(convertBytesToReadableSize(data.size))}*`,
				`Batch: *${escapeTelegramMessage(authData.batch)}*`,
				`Upload Timestamp: *${escapeTelegramMessage(new Date(currentTime).toISOString())}*`
			].join('\n'),
			parse_mode: 'MarkdownV2'
		})

		return res.send({ status: 'success' })
	} catch (e) {
		console.error(e)
		return res.sendStatus(500)
	}
})
