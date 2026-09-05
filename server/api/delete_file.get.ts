import { CopyObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'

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

		const data = await mongo.dbs.files.findOneAndDelete({
			_id: new mongo.ObjectId(query._id),
			batch: authData.batch
		})
		if (!data) return res.send({ status: 'success' })

		const binKey = `${GP.RECYCLE_BIN_KEY}/${data.key}`
		await s3.send(
			new CopyObjectCommand({
				Bucket: GP.DB_AND_BUCKET_NAME,
				// CopySource must be URL encoded, different from Key
				CopySource: `${GP.DB_AND_BUCKET_NAME}/${data.key.split('/').map(encodeURIComponent).join('/')}`,
				Key: binKey
			})
		)

		await s3.send(
			new DeleteObjectCommand({
				Bucket: GP.DB_AND_BUCKET_NAME,
				Key: data.key
			})
		)

		const timestamp = Date.now()
		await mongo.dbs.recycleBin.insertOne({
			...data,
			binKey: binKey,
			deletionTS: timestamp,
			expiryTS: timestamp + (GP.RECYCLE_BIN_FILE_AGE + GP.TIME_BUFFER) * 1000
		})

		await sendTelegramMessage({
			text: [
				`File moved to recycle bin: *${escapeTelegramMessage(data.originalName)}*`,
				`Size: *${escapeTelegramMessage(convertBytesToReadableSize(data.size))}*`,
				`Batch: *${escapeTelegramMessage(authData.batch)}*`,
				`Deletion Timestamp: *${escapeTelegramMessage(new Date(timestamp).toISOString())}*`,
				`Expiry Timestamp: *${escapeTelegramMessage(new Date(timestamp + (GP.RECYCLE_BIN_FILE_AGE + GP.TIME_BUFFER) * 1000).toISOString())}*`
			].join('\n'),
			parse_mode: 'MarkdownV2'
		})

		return res.send({ status: 'success' })
	} catch (e) {
		console.error(e)
		return res.sendStatus(500)
	}
})
