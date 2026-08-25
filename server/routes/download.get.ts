import { GetObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const schema = z.object({
	batch: z.string().min(4).max(6),
	id: z.string().refine(id => mongo.ObjectId.isValid(id))
})

export default defineEventHandler(async event => {
	const { req, res } = modifyH3(event)

	try {
		/**
		 * Removed auth from downlaoding so users can directly share links and others can download files without logging in.
		 */

		// const authData = await auth(event)
		// if (!authData) return res.sendStatus(401)
		// if (authData.type !== 'batch') return res.sendStatus(403)

		const { data: query, error: validationError } = schema.safeParse(
			req.getQuery()
		)
		if (validationError) {
			return res.setStatus(400).send({
				status: 'validation_error',
				error: validationError.issues
			})
		}

		const data = await mongo.dbs.files.findOne(
			{
				_id: new mongo.ObjectId(query.id),
				batch: query.batch
			},
			{ projection: { key: 1, originalName: 1 } }
		)
		if (!data) return res.sendStatus(404)

		const command = new GetObjectCommand({
			Bucket: GP.DB_AND_BUCKET_NAME,
			Key: data.key,
			ResponseContentDisposition: `attachment; filename="${data.originalName}"`
		})
		const url = await getSignedUrl(s3, command, {
			expiresIn: GP.DOWNLOAD_URL_AGE
		})

		return res.redirect(url)
	} catch (e) {
		console.error(e)
		return res.sendStatus(500)
	}
})
