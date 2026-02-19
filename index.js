#!/usr/bin/env node

import fs from "fs";
import path from "path";
import sharp from "sharp";
import inquirer from "inquirer";
import chalk from "chalk";

const MAX_SIZE = 1024 * 1024; // 1MB

async function compressImage(inputPath, outputPath, initialQuality = 80) {
  let currentQuality = initialQuality;
  let currentWidth = null;
  let currentHeight = null;

  // Get metadata
  const metadata = await sharp(inputPath).metadata();
  currentWidth = metadata.width;
  currentHeight = metadata.height;

  while (true) {
    let pipeline = sharp(inputPath);

    if (currentWidth && currentHeight) {
      pipeline = pipeline.resize(currentWidth, currentHeight);
    }

    const format = path.extname(inputPath).toLowerCase();
    if (format === ".jpg" || format === ".jpeg") {
      pipeline = pipeline.jpeg({ quality: currentQuality });
    } else if (format === ".png") {
      pipeline = pipeline.png({ quality: currentQuality, compressionLevel: 9 });
    } else if (format === ".webp") {
      pipeline = pipeline.webp({ quality: currentQuality });
    } else {
      // Fallback to jpeg for other formats or unhandled types
      pipeline = pipeline.jpeg({ quality: currentQuality });
    }

    await pipeline.toFile(outputPath);
    const stats = fs.statSync(outputPath);

    if (stats.size <= MAX_SIZE || currentQuality <= 10) {
      return stats.size;
    }

    // Reduce quality
    currentQuality -= 10;

    // If quality is already low, start resizing
    if (currentQuality < 30) {
      currentWidth = Math.floor(currentWidth * 0.9);
      currentHeight = Math.floor(currentHeight * 0.9);
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  let filePathArg = null;
  let saveOptionArg = null;

  // Parse arguments
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "-c") {
      saveOptionArg = "copy";
    } else if (arg === "-e") {
      saveOptionArg = "overwrite";
    } else if (!arg.startsWith("-")) {
      filePathArg = arg;
    }
  }

  console.log(
    chalk.bold.blue("\n--- icompress: Profile Image Optimizer ---\n"),
  );

  let filePath = filePathArg;
  let saveOption = saveOptionArg;

  // Interactive fallback for filePath
  if (!filePath) {
    const answers = await inquirer.prompt([
      {
        type: "input",
        name: "filePath",
        message: "Enter the path to the image file:",
        validate: (input) => {
          if (fs.existsSync(input) && fs.lstatSync(input).isFile()) {
            return true;
          }
          return "Please enter a valid file path.";
        },
      },
    ]);
    filePath = answers.filePath;
  } else if (!fs.existsSync(filePath) || !fs.lstatSync(filePath).isFile()) {
    console.error(chalk.red(`\n✖ Error: File not found: ${filePath}`));
    process.exit(1);
  }

  // Interactive fallback for saveOption
  if (!saveOption) {
    const answers = await inquirer.prompt([
      {
        type: "list",
        name: "saveOption",
        message: "What would you like to do with the modified file?",
        choices: [
          { name: "Create a copy", value: "copy" },
          { name: "Edit the original", value: "overwrite" },
        ],
      },
    ]);
    saveOption = answers.saveOption;
  }

  const ext = path.extname(filePath);
  const dir = path.dirname(filePath);
  const base = path.basename(filePath, ext);

  let outputPath;
  if (saveOption === "copy") {
    outputPath = path.join(dir, `${base}_compressed${ext}`);
  } else {
    outputPath = path.join(dir, `${base}_temp${ext}`);
  }

  const spinner = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
  let i = 0;
  const interval = setInterval(() => {
    process.stdout.write(
      `\r${chalk.yellow(spinner[i++ % spinner.length])} Compressing...`,
    );
  }, 100);

  try {
    const finalSize = await compressImage(filePath, outputPath);
    clearInterval(interval);
    process.stdout.write("\r");

    if (saveOption === "overwrite") {
      fs.renameSync(outputPath, filePath);
      console.log(
        chalk.green(
          `\n✔ Success! Original file compressed to ${(finalSize / 1024 / 1024).toFixed(2)}MB`,
        ),
      );
    } else {
      console.log(
        chalk.green(`\n✔ Success! Compressed file created at: ${outputPath}`),
      );
      console.log(
        chalk.dim(`  Final size: ${(finalSize / 1024 / 1024).toFixed(2)}MB`),
      );
    }
  } catch (error) {
    clearInterval(interval);
    console.error(chalk.red(`\n✖ Error during compression: ${error.message}`));
  }
}

main();
