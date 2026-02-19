# icompress

`icompress` is a lightweight, high-performance CLI tool built with Node.js and `sharp` to compress images to under 1MB—perfect for meeting profile picture requirements.

## 🚀 Features

- **Blazing Fast**: Uses `sharp` for efficient image processing.
- **Progressive Compression**: Automatically adjusts quality and dimensions until the file is under 1MB.
- **Interactive or Direct**: Use the guided CLI prompts or fast command-line flags.
- **Format Support**: Handles JPEG, PNG, and WebP.

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/josephcalderon/icompress.git

# Enter the directory
cd icompress

# Install dependencies
npm install

# Link globally (to use the 'icompress' command anywhere)
npm link
```

## 🛠 Usage

### Interactive Mode

Simply run the command and follow the prompts:

```bash
icompress
```

### Direct Mode (Flags)

Provide the file path and a flag to skip the prompts:

```bash
# Create a compressed copy
icompress profile.jpg -c

# Edit/Overwrite the original image
icompress profile.jpg -e
```

## 📄 License

MIT
