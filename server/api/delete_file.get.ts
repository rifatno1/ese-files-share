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

		await mongo.dbs.recycleBin.insertOne({
			...data,
			deletionTS: Date.now()
		})

		return res.send({ status: 'success' })
	} catch (e) {
		console.error(e)
		return res.sendStatus(500)
	}
})
