---
title: "Orbbec Gemini 2 Connection Check"
description: "Connect a Gemini 2 and confirm that Orbbec Viewer can display a depth frame."
lang: en
tags: [orbbec, gemini-2]
sources:
  - https://github.com/orbbec/OrbbecSDK_v2
---

# Orbbec Gemini 2 Connection Check

Use this check to confirm that your host can open the camera and display depth frames before you start an application.

## Before you start

- Use an Orbbec Gemini 2 and a USB cable that carries data.
- Install Orbbec Viewer for your computer. Check device and operating system compatibility in the [Orbbec SDK documentation](https://github.com/orbbec/OrbbecSDK_v2).

## Check the connection

![Connect the camera, open Orbbec Viewer, and check the depth preview.](./assets/connection-check.png)

1. Connect the camera to a USB 3 port on your computer.
2. Open Orbbec Viewer and select the Gemini 2.
3. Enable the depth stream and place an object in front of the camera.

## Confirm the result

The viewer lists **Gemini 2** and shows a depth image that updates when you move the object.

## If the camera is missing

Check the data cable and try another USB 3 port. On Linux, you can also list the attached USB devices:

```bash
lsusb
```

If the camera appears in the USB list, follow the SDK documentation for device permissions and check whether another application is using the camera.

## References

- [Orbbec SDK v2 supported devices and documentation](https://github.com/orbbec/OrbbecSDK_v2)
