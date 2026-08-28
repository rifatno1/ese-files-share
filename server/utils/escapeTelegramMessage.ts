export default function (text: string) {
	// taken from chatGPT
	return text.replace(/[_*[\]()~`>#+\-=|{}.!\\]/g, '\\$&')
}
