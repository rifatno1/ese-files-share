import { DeleteBucketCorsCommand } from '@aws-sdk/client-s3'

export default defineEventHandler(async event => {
	const { res } = modifyH3(event)
	try {
		const authData = await auth(event)
		if (!authData) return res.sendStatus(401)
		if (authData.type !== 'admin') return res.sendStatus(403)

		const command = new DeleteBucketCorsCommand({
			Bucket: GP.DB_AND_BUCKET_NAME
		})

		await s3.send(command)
		return res.send({ status: 'success' })
	} catch (e) {
		console.error(e)
		return res.sendStatus(500)
	}
})
