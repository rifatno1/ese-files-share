import { DeleteObjectCommand } from '@aws-sdk/client-s3'

let lastRunTimestamp = 0

async function deleteExpiredLinks(currentTimestamp: number) {
	const data = await mongo.dbs.createdLinks.deleteMany({
		expiryTS: { $lte: currentTimestamp }
	})

	if (data.deletedCount) {
		await sendTelegramMessage({
			text: [
				`Deleted *${data.deletedCount}* Expired Links`,
				`Timestamp: *${escapeTelegramMessage(new Date().toISOString())}*`
			].join('\n'),
			parse_mode: 'MarkdownV2'
		})
	}
}

async function deleteExpiredRecycleBinFiles(currentTimestamp: number) {
	const docs = await mongo.dbs.recycleBin
		.find(
			{ expiryTS: { $lte: currentTimestamp }, errored: { $ne: true } },
			{ projection: { _id: 1, binKey: 1, originalName: 1, size: 1, batch: 1 } }
		)
		.toArray()

	const promises = docs.map(doc =>
		s3.send(
			new DeleteObjectCommand({
				Bucket: GP.DB_AND_BUCKET_NAME,
				Key: doc.binKey
			})
		)
	)

	const deleteSuccess: (typeof docs)[0][] = []
	const deleteFailed: (typeof docs)[0][] = []

	;(await Promise.allSettled(promises)).forEach((res, index) => {
		if (res.status === 'fulfilled') deleteSuccess.push(docs[index]!)
		else deleteFailed.push(docs[index]!)
	})

	await mongo.dbs.recycleBin.deleteMany({
		_id: { $in: deleteSuccess.map(doc => doc._id) }
	})

	if (deleteSuccess.length) {
		await sendTelegramMessage({
			text: [
				`Deleted *${deleteSuccess.length}* files from Recycle Bin`,
				`Files: ${deleteSuccess
					.map(doc => {
						return `\n*${escapeTelegramMessage(`${doc.originalName} [${convertBytesToReadableSize(doc.size)}] [${doc.batch}]`)}*`
					})
					.join(',')}`,
				`Timestamp: *${escapeTelegramMessage(new Date().toISOString())}*`
			].join('\n'),
			parse_mode: 'MarkdownV2'
		})
	}

	if (deleteFailed.length) {
		await mongo.dbs.recycleBin.updateMany(
			{ _id: { $in: deleteFailed.map(doc => doc._id) } },
			{ $set: { errored: true } }
		)

		await sendTelegramMessage({
			text: [
				`Failed to deleted *${deleteFailed.length}* files from Recycle Bin`,
				`Files: ${deleteFailed
					.map(doc => {
						return `\n*${escapeTelegramMessage(`${doc.originalName} [${convertBytesToReadableSize(doc.size)}] [${doc.batch}]`)}*`
					})
					.join(',')}`,
				`These file entried have been marked as errored and will not be retried until manually fixed.`,
				`Timestamp: *${escapeTelegramMessage(new Date().toISOString())}*`
			].join('\n'),
			parse_mode: 'MarkdownV2'
		})
	}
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
			.findOne({ _id: 'automatic-tasks' })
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
		console.error('Automatic tasks errored.', error)
		lastRunTimestamp = 0
	}
}
