export const GP = {
	MAX_FILE_SIZE: 4 * 1024 * 1024 * 1024, // maximum file size in bytes (4 GB)
	MAX_FILE_NAME_LENGTH: 512,
	MAX_FILE_CONTENT_TYPE_LENGTH: 256,
	FILE_UPLOAD_URL_AGE: 86400, // 24 hours in seconds
	BUCKET_CORS_AGE: 3600, // 1 hour in seconds
	RECYCLE_BIN_FILE_AGE: 7 * 86400, // 7 days in seconds
	DOWNLOAD_URL_AGE: 7 * 86400, // 7 days in seconds
	TIME_BUFFER: 10, // 10 seconds buffer
	DB_AND_BUCKET_NAME: 'ese-files-share',
	FILES_PER_PAGE: 25,
	COOKIE_MAX_AGE: 86400 * 30, // 30 days in seconds
	MAX_TOKEN_AGE: 120, // 2 minutes in seconds
	AUTOMATIC_TASKS_INTERVAL: 6 * 3600, // 6 hour in seconds
	RECYCLE_BIN_KEY: 'recycle_bin'
}
