import { DeleteObjectCommand } from '@aws-sdk/client-s3'
import { ObjectId } from 'mongodb'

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
			{ expiryTS: { $lte: currentTimestamp } },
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

	const result = await Promise.allSettled(promises)
	const deletedIds = result.reduce<ObjectId[]>((acc, res, index) => {
		if (res.status === 'fulfilled') acc.push(docs[index]!._id)
		return acc
	}, [])

	const data = await mongo.dbs.recycleBin.deleteMany({
		_id: { $in: deletedIds }
	})

	if (data.deletedCount) {
		await sendTelegramMessage({
			text: [
				`Deleted *${data.deletedCount}* files from Recycle Bin`,
				`Files: ${deletedIds
					.map(_id => {
						const doc = docs.find(d => d._id.equals(_id))!
						return `\n*${escapeTelegramMessage(`${doc.originalName} [${convertBytesToReadableSize(doc.size)}] [${doc.batch}]`)}*`
					})
					.join(',')}`,
				`Timestamp: *${escapeTelegramMessage(new Date().toISOString())}*`
			].join('\n'),
			parse_mode: 'MarkdownV2'
		})
	}

	if (deletedIds.length !== docs.length) {
		throw new Error(`Failed to delete ${docs.length - deletedIds.length} files`)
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
