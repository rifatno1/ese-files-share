const schema = z.strictObject({
	page: z.coerce.number().int().min(1),
	sortBy: z.enum(['uploadTS', 'originalName', 'size', 'mimeType']),
	order: z.enum(['asc', 'desc'])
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

		const files = await mongo.dbs.files
			.find(
				{ batch: authData.batch },
				{
					projection: {
						_id: 1,
						originalName: 1,
						mimeType: 1,
						size: 1,
						uploadTS: 1
					}
				}
			)
			.sort({ [query.sortBy]: query.order === 'asc' ? 1 : -1 })
			.skip((query.page - 1) * GP.FILES_PER_PAGE)
			.limit(GP.FILES_PER_PAGE + 1)
			.toArray()

		return res.send({
			status: 'success',
			data: { files, hasMore: files.length > GP.FILES_PER_PAGE }
		})
	} catch (e) {
		console.error(e)
		res.sendStatus(500)
	}
})
