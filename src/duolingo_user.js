function request_listener(details) {
	let filter = browser.webRequest.filterResponseData(details.requestId);
	let datalen = 0;
	let data = [];
	filter.ondata = (event) => {
		let as_array = new Uint8Array(event.data);
		for(const b of as_array){
			data[datalen] = b;
			datalen = datalen + 1;
		}
	};
	filter.onstop = (event) => {
		let orig_array = new Uint8Array(data);
		let decoder = new TextDecoder("utf-8");
		let text = decoder.decode(orig_array);
		if (text == ""){
			filter.write(orig_array);
			filter.disconnect();
			return;			
		}
		let json = JSON.parse(text);

		if (json["hasPlus"] != undefined){
			console.log(json);
			// stops the nagging about super
			json["shouldPreventMonetizationForSchoolsUser"] = true;
		}

		let encoder = new TextEncoder("utf-8");
		let new_data = encoder.encode(JSON.stringify(json));
		
		filter.write(new_data);
		filter.disconnect();
	}
}

let request_listener_filter = {
	urls: ["*://www.duolingo.com/*/users/*"]
};

browser.webRequest.onBeforeRequest.addListener(request_listener, request_listener_filter, ["blocking"])
