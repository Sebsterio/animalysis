// Downscale image file and convert it to a (short) data URL
export const getImageDataUrl = (file, maxSize = 400) =>
	new Promise((resolve, reject) => {
		const src = URL.createObjectURL(file);
		const img = new Image();
		img.onload = () => {
			const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
			const canvas = document.createElement("canvas");
			canvas.width = Math.round(img.width * scale);
			canvas.height = Math.round(img.height * scale);
			const ctx = canvas.getContext("2d");
			ctx.fillStyle = "#fff"; // JPEG has no transparency
			ctx.fillRect(0, 0, canvas.width, canvas.height);
			ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
			URL.revokeObjectURL(src);
			resolve(canvas.toDataURL("image/jpeg", 0.8));
		};
		img.onerror = () => {
			URL.revokeObjectURL(src);
			reject(new Error("Not an image"));
		};
		img.src = src;
	});
