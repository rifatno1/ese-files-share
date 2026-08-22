import { PutBucketCorsCommand } from '@aws-sdk/client-s3'

const schema = z.strictObject({
	origin: z.union([
		z.url({ protocol: /^https?$/ }).transform(url => [new URL(url).origin]),
		z
			.array(
				z.url({ protocol: /^https?$/ }).transform(url => new URL(url).origin)
			)
			.nonempty()
	])
})

export default defineEventHandler(async event => {
	const { req, res } = modifyH3(event)
	try {
		const authData = await auth(event)
		if (!authData) return res.sendStatus(401)
		if (authData.type !== 'admin') return res.sendStatus(403)

		const { data: query, error: validationError } = schema.safeParse(
			req.getQuery()
		)
		if (validationError) {
			return res.setStatus(400).send({
				status: 'validation_error',
				error: validationError.issues
			})
		}

		const command = new PutBucketCorsCommand({
			Bucket: GP.DB_AND_BUCKET_NAME,
			CORSConfiguration: {
				CORSRules: [
					{
						AllowedHeaders: ['*'],
						AllowedMethods: ['GET', 'PUT', 'POST', 'DELETE', 'HEAD'],
						AllowedOrigins: query.origin,
						ExposeHeaders: ['ETag'],
						MaxAgeSeconds: GP.BUCKET_CORS_AGE
					}
				]
			}
		})

		await s3.send(command)
		return res.send({ status: 'success' })
	} catch (e) {
		console.error(e)
		return res.sendStatus(500)
	}
})
