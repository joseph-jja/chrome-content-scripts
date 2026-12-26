#include <napi.h>
#include <iostream>
#include <fstream>
#include <string>
#include <fcntl.h>   // For open, fcntl, O_*, F_*
#include <unistd.h>  // For close (good practice to include when using file descriptors)
#include <cstring>   // For strerror/perror
#include <errno.h>    // Error number definitions
#include <termios.h>  // POSIX terminal control definitions
#include <cstdio>  // POSIX standard functions (read, write, close)
#include <map>

// Define the serial port device file path
// NOTE: Change this to your actual serial port (e.g., "/dev/ttyACM0" or "COM3" equivalent)
#define SERIAL_PORT "/dev/ttyUSB0"
#define BAUD_RATE "9600"
#define BUFFER_SIZE 128

// multiply these to times each other
// to see how long to wait when no data is to read
// so that we do not try to read forever
// also multiply by VTIME 
// this will calculate timeout 60 * 10 + 60 * 0.25 = 600ms + 15s 
#define READ_SLEEP_DELAY  10 // micro second delay between reads
#define MAX_READ_COUNT 60   // number of times to try to read in data 

// Global file stream (for simplicity; real apps might manage this per-instance or context)
int fd = -1;

speed_t get_baud_rate(std::string speed) {
    static const std::map<std::string, speed_t> baud_map = {
        {"9600", B9600}, {"19200", B19200}, {"38400", B38400},
        {"57600", B57600}, {"115200", B115200}
    };
    auto it = baud_map.find(speed);
    return (it != baud_map.end()) ? it->second : B9600; // Default to 9600
}

/**
 * @brief Configures the serial port settings (baud rate, data bits, parity, stop bits).
 * @param fd The file descriptor of the opened serial port.
 * @return 0 on success, -1 on failure.
 */
int configure_port(int fd, speed_t speed) {
    struct termios tty;

    // Get the current terminal attributes
    if (tcgetattr(fd, &tty) != 0) {
        perror("Error getting port attributes (tcgetattr)");
        return -1;
    }

    cfsetospeed(&tty, speed);
    cfsetispeed(&tty, speed);
    
    // CSIZE: 8 bits per byte (CS8)
    tty.c_cflag &= ~CSIZE;
    tty.c_cflag |= CS8;

    // IGNPAR: Ignore framing errors and parity errors
    tty.c_iflag |= IGNPAR;

    // CLOCAL: Ignore modem control lines (DCD, etc.)
    // CREAD: Enable receiver
    tty.c_cflag |= (CLOCAL | CREAD);

    // Disable parity (PARENB = Parity Enable, PARODD = Odd Parity)
    tty.c_cflag &= ~PARENB;
    tty.c_cflag &= ~PARODD;

    // Disable hardware flow control (RTS/CTS)
    tty.c_cflag &= ~CRTSCTS;

    // 1 stop bit
    tty.c_cflag &= ~CSTOPB;

    // --- Setting Local Modes ---
    // ICANON: Disable canonical mode (line-by-line input)
    // ECHO: Disable echo
    // ECHOE: Disable erase
    // ISIG: Disable interpretation of INTR, QUIT, and SUSP chars
    tty.c_lflag &= ~(ICANON | ECHO | ECHOE | ISIG);

    // --- Setting Input Modes ---
    // IXON/IXOFF: Disable software flow control (XON/XOFF)
    tty.c_iflag &= ~(IXON | IXOFF | IXANY);

    // ICRNL: Translate CR to NL (Disable this for raw data)
    tty.c_iflag &= ~(ICRNL);

    // --- Setting Output Modes ---
    // OPOST: Disable post-processing of output (raw output)
    tty.c_oflag &= ~OPOST;

    // --- Setting Control Characters (VMIN/VTIME) ---
    // VMIN = 0: Minimum number of characters to read (0 means don't wait for minimum)
    // VTIME = 10: Timeout in 2.5 * 0.1 seconds (0.25 second) for non-canonical read
    tty.c_cc[VMIN]  = 0;
    tty.c_cc[VTIME] = 2.5; // Timeout = 0.25 second

    // Flush pending data and apply the new configuration
    if (tcsetattr(fd, TCSANOW, &tty) != 0) {
        perror("Error applying port attributes (tcsetattr)");
        return -1;
    }

    printf("Serial port configured successfully at %s baud.\n", BAUD_RATE);
    return 0;
}


// void open(string path, string mode)
Napi::Number Open(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();

    // 2. Extract arguments
    std::string path;
    std::string baud_rate;

    if (info.Length() < 1 || !info[0].IsString()) {
        path = SERIAL_PORT;
    } else {
        path = info[0].As<Napi::String>().Utf8Value();
    }
        
    // 1. Check arguments
    if (info.Length() < 2 || !info[1].IsString()) {
        baud_rate = BAUD_RATE;
    } else {
        baud_rate = info[1].As<Napi::String>().Utf8Value();
    }

    // we can only open a fd if it is not open already 
    if (fd == -1 ) {
       fd = open(path.c_str(), O_RDWR | O_NOCTTY | O_NDELAY);
    }
    
    if (fd < 0) {
        // perror is a standard C function that prints a descriptive error message 
        // to stderr, based on the current value of 'errno'.
        perror("Error opening serial port");
        return Napi::Number::New(env, -2.0);
    } else {
        // Clear the O_NDELAY flag after opening to restore blocking behavior
        // fcntl(fd, F_SETFL, 0) sets the file status flags to 0 (blocking).
        if (fcntl(fd, F_SETFL, 0) == -1) {
            perror("Error clearing O_NDELAY flag");
            // Although the port is open, a failure here might warrant closing it or logging
            // a more severe error. For simplicity, we just log the fcntl error.
            return Napi::Number::New(env, -3.0);
        }
        if (configure_port(fd, get_baud_rate(baud_rate)) < 0) {
            perror("Error configuring port");
            return Napi::Number::New(env, -4.0);
        }
    }
    
    return Napi::Number::New(env, 0.0);
}

// void close()
Napi::Number Close(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();

    if (close(fd) < 0) {
        perror("Error closing serial port");
        return Napi::Number::New(env, -1.0);
    }

    // reset this to -1 so it can be opened next time
    fd = -1;
    
    return Napi::Number::New(env, 0.0);
}

// int read() - simplified to return a single byte/character as an int
// read in data from the serial port
Napi::Value Read(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    //Napi::Number returnCode = Napi::Number::New(env, -2);

    if (fd < 0) {
        Napi::Error::New(env, "File is not open for reading").ThrowAsJavaScriptException();
        return env.Undefined();
    }

    // check for first argument
    if (info.Length() < 1 || info[0].IsEmpty() || info[0].IsNull()) {
        Napi::Error::New(env, "At least 1 argument is required for reading data").ThrowAsJavaScriptException();
        return env.Undefined();
    }

    // Check if the first argument is a boolean
    if (!info[0].IsBoolean()) {
        Napi::TypeError::New(env, "Argument 1 must be a boolean").ThrowAsJavaScriptException();
        return env.Undefined();
    }

    // we now know we have a boolean reply or not
    bool isBinaryReply = info[0].As<Napi::Boolean>().Value(); 

    bool hasEnding = false;
    char endingChar = '#';  // assume default ending character 
    if (!isBinaryReply) {
        if (info.Length() > 1 && !info[1].IsEmpty() &&
            !info[1].IsNull() && info[1].IsString()) 
        {
            hasEnding = true;
            std::string str = info[1].As<Napi::String>().Utf8Value(); 
            endingChar = str.c_str()[0];
        }
    } 

    int readLen = BUFFER_SIZE - 1;
    bool hasReadLengthSet = false;
    if (info.Length() > 2 && !info[2].IsNull() && info[2].IsNumber()) {
        int32_t len = info[2].As<Napi::Number>().Int32Value();
        hasReadLengthSet = true;
        if (len > 0 && len < readLen) {
            readLen = (int)len;
        }
    }


    // output buffer
    char buffer[BUFFER_SIZE + 1];
    memset(buffer, '\0', BUFFER_SIZE + 1);

    int i = 0;
    int loop_count = 0;
    bool foundEnd = false;

    // temp storage space
    while (!foundEnd && i < readLen && loop_count < MAX_READ_COUNT) {

        char incomingByte;
        int n = read(fd, &incomingByte, 1);
        
        if (n > 0) {

            // Reset loop count when we actually get data
            bool isCharacter = ((int)incomingByte >= 32 && (int)incomingByte < 127);
            if (isCharacter) {
                loop_count = 0; 
                buffer[i++] = incomingByte;

                if (isBinaryReply) {
                    // Binary commands: return immediately on '0' or '1'
                    if (incomingByte == '0' || incomingByte == '1') {
                        foundEnd = true;
                    } 
                } else if (hasReadLengthSet && i >= readLen) {
                    foundEnd = true;
                } else if (hasEnding && incomingByte == endingChar) {
                    // Text mode: stop at '#' or specified delimiter
                    foundEnd = true;
                }
            }
        } else {
            // No data available: sleep and increment attempts
            usleep(READ_SLEEP_DELAY);
            perror("Error reading from serial port");
        }             
        loop_count++;
    }
    
    if (i > 0) {
        return Napi::String::New(env, buffer, i);
    }
    
    return env.Undefined();
}

Napi::String arrayBufferToString(Napi::Env env, Napi::ArrayBuffer arrayBuffer) {
 
    // Get a pointer to the ArrayBuffer's data and its length
    void* arrayBufferData = arrayBuffer.Data();
    size_t arrayBufferLength = arrayBuffer.ByteLength();
    
    Napi::Buffer buffer = Napi::Buffer<char>::Copy(env, static_cast<char*>(arrayBufferData), arrayBufferLength);

    // Get the raw data pointer and length from the Napi::Buffer
    const char* bufferData = buffer.Data();
    size_t bufferLength = buffer.Length();  

    std::string resultString(bufferData, bufferLength);
    return Napi::String::New(env, resultString);     
}

// void write(string data)
// write data out the usb port 
Napi::Number Write(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();

    // 1. Check arguments
    if (info.Length() != 1) {
        Napi::TypeError::New(env, "Expected one argument: data to write").ThrowAsJavaScriptException();
        return Napi::Number::New(env, -2.0);
    }
       
    if (!info[0].IsString() && !info[0].IsBuffer() && !info[0].IsArrayBuffer()) {
        Napi::TypeError::New(env, "Expected string or Buffer or ArrayBuffer argument: data to write").ThrowAsJavaScriptException();
        return Napi::Number::New(env, -2.0);
    }    
        
    if (fd < 0) {
        Napi::Error::New(env, "File is not open for writing").ThrowAsJavaScriptException();
        return Napi::Number::New(env, -3.0);
    }
    
    // 2. Extract argument
    Napi::String string_data;
    if (info[0].IsArrayBuffer()) {
        // todo test
        Napi::ArrayBuffer arrayBuffer = info[0].As<Napi::ArrayBuffer>();
   
        string_data = arrayBufferToString(env, arrayBuffer);

    } else if (info[0].IsBuffer()) {

        Napi::Buffer<char> buffer = info[0].As<Napi::Buffer<char>>();
        // Get the raw data pointer and length from the Napi::Buffer
        const char* bufferData = buffer.Data();
        size_t bufferLength = buffer.Length();

        std::string resultString(bufferData, bufferLength);
        string_data = Napi::String::New(env, resultString);
   
    } else {
       string_data = info[0].As<Napi::String>();
    }
   
    std::string data = string_data.As<Napi::String>().Utf8Value();
 
    int len = data.length();
    int n = write(fd, data.c_str(), len);
    if (n < 0) {
        perror("Error writing to serial port");
        Napi::Error::New(env, "Error during file write").ThrowAsJavaScriptException();
        return Napi::Number::New(env, -4.0);
    }
    printf("Wrote %d bytes: '%s'\n", n, data.c_str());

    // used to debug or verify ACK command sent correctly
    // and the command is sent correctly 
    /*
    printf("HEX DEBUG: ");
    for (unsigned char c : data) {
        printf("%02x ", c);
    }
    printf("\n");
    */
    
    double rc = n;

    return Napi::Number::New(env, rc);
}

// --- Module Initialization ---
Napi::Object Init(Napi::Env env, Napi::Object exports) {
    exports.Set(
        "open", 
        Napi::Function::New(env, Open, "open")
    );
    exports.Set(
        "close", 
        Napi::Function::New(env, Close, "close")
    );
    exports.Set(
        "read", 
        Napi::Function::New(env, Read, "read")
    );
    exports.Set(
        "write", 
        Napi::Function::New(env, Write, "write")
    );
    return exports;
}

// Register the module
NODE_API_MODULE(NODE_GYP_MODULE_NAME, Init)
