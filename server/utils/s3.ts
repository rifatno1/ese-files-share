import { S3Client } from '@aws-sdk/client-s3'

export const s3 = new S3Client({
	region: process.env.TENBYTE_REGION,
	endpoint: process.env.TENBYTE_ENDPOINT,
	credentials: {
		accessKeyId: process.env.TENBYTE_ACCESS_KEY!,
		secretAccessKey: process.env.TENBYTE_SECRET_ACCESS_KEY!
	},
	forcePathStyle: true
})
