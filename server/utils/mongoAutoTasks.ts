import { DeleteObjectCommand } from '@aws-sdk/client-s3'

let lastRunTimestamp = 0

async function deleteExpiredLinks(currentTimestamp: number) {
	const docs = await mongo.dbs.createdLinks
		.find({ expiryTS: { $lte: currentTimestamp } }, { projection: { _id: 1 } })
		.toArray()

	const promises = docs.map(doc =>
		mongo.dbs.createdLinks.deleteOne({ _id: doc._id })
	)

	await Promise.all(promises)
}

async function deleteExpiredRecycleBinFiles(currentTimestamp: number) {
	const docs = await mongo.dbs.recycleBin
		.find(
			{ expiryTS: { $lte: currentTimestamp } },
			{ projection: { _id: 1, key: 1 } }
		)
		.toArray()

	const promises = docs.map(async doc => {
		await s3.send(
			new DeleteObjectCommand({
				Bucket: GP.DB_AND_BUCKET_NAME,
				Key: doc.key
			})
		)
		await mongo.dbs.recycleBin.deleteOne({ _id: doc._id })
	})

	await Promise.all(promises)
}

export default async function () {
	const currentTimestamp = Date.now()

	if (
		lastRunTimestamp >=
		currentTimestamp - GP.AUTOMATIC_TASKS_INTERVAL * 1000
	) {
		return
	}

	// setting it early to avoid multiple parallel runs
	lastRunTimestamp = currentTimestamp
	console.info('Running automatic tasks...')

	try {
		const got = await mongo.dbs
			.others<MongoOthersType_AutomaticTasks>()
			.findOne({
				_id: 'automatic-tasks'
			})
		if (
			got?.lastRunTS &&
			got.lastRunTS >= currentTimestamp - GP.AUTOMATIC_TASKS_INTERVAL * 1000
		) {
			lastRunTimestamp = got.lastRunTS
			console.info('Automatic tasks already ran recently. Skipping.')
			return
		}

		await Promise.all([
			deleteExpiredLinks(currentTimestamp),
			deleteExpiredRecycleBinFiles(currentTimestamp)
		])

		await mongo.dbs
			.others<MongoOthersType_AutomaticTasks>()
			.updateOne(
				{ _id: 'automatic-tasks' },
				{ $set: { lastRunTS: currentTimestamp } },
				{ upsert: true }
			)

		console.info('Automatic tasks completed successfully.')
	} catch (error) {
		console.info('Automatic tasks errored.')
		console.error(error)
		lastRunTimestamp = 0
	}
}
