---
title: Gemini 2 SDK quickstart
description: Check that the Orbbec SDK detects a Gemini 2 camera.
lang: en
topic: Getting started
products: [orbbec-gemini-2]
sidebar: false
---

# Check whether the Orbbec SDK detects your Gemini 2

Use the Orbbec SDK v2 enumeration example to see whether Ubuntu detects your [Gemini 2](/products/orbbec-gemini-2.html) and lists its sensors.

## Before you start

- Check the Gemini 2 firmware and Ubuntu versions against the [Orbbec SDK v2 support table](https://github.com/orbbec/OrbbecSDK_v2#14-supported-devices).
- Install the SDK and obtain or build the enumeration example using the [Orbbec installation guide](https://orbbec.github.io/OrbbecSDK_v2/docs/tutorial/installation_and_development_guide.html) and [enumeration example](https://github.com/orbbec/OrbbecSDK_v2/tree/main/examples/0.basic.enumerate). Follow the vendor's Linux device-access setup.
- Connect the camera to a USB 3.0 host port using a cable that carries both data and power.

## List the camera and its sensors

1. Open a terminal in the directory containing the built sample and run:

   ```bash
   ./ob_enumerate
   ```

2. Select the number shown next to **Orbbec Gemini 2** when the example offers a device choice. The numbering depends on the attached devices.
3. Check the displayed model and sensor list. The expected output describes the connected camera and may include color, depth, infrared and motion sensors. Stream capture is a separate check.

If no camera appears, close any other camera tools, then recheck the USB connection and your user's device permissions.

[Gemini 2 product details](/products/orbbec-gemini-2.html) · [Browse Orbbec models](/products/brands/orbbec.html)
