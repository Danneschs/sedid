#!/bin/sh
# Builds GNU sed 4.9 with the SEDid trace patch (trace.patch) to WebAssembly
# and copies sed.mjs + sed.wasm into the app. Needs podman (or docker) and curl.
set -e
cd "$(dirname "$0")"
run=$(command -v podman || command -v docker)
out=../app/src/debugger/sed

if [ ! -d sed-4.9 ]; then
	curl -sSL https://ftp.gnu.org/gnu/sed/sed-4.9.tar.xz | tar xJ
	# the ceiling stops git from treating sed-4.9 as part of this repo
	(cd sed-4.9 && GIT_CEILING_DIRECTORIES="$PWD/.." git apply ../trace.patch)
fi

# --build + --host force cross-compiling: configure must not run its test programs,
# some of them (nanosleep, sleep) hang forever under Node.
"$run" run --rm -v "$PWD/sed-4.9:/src:Z" -w /src docker.io/emscripten/emsdk sh -c '
	[ -f Makefile ] || emconfigure ./configure --build=x86_64-pc-linux-gnu --host=wasm32-unknown-emscripten \
		--disable-nls --disable-acl --without-selinux CFLAGS=-O2
	emmake make -j"$(nproc)" sed/sed LDFLAGS="-sMODULARIZE -sEXPORT_ES6 -sINVOKE_RUN=0 -sFORCE_FILESYSTEM \
		-sALLOW_MEMORY_GROWTH -sEXPORTED_RUNTIME_METHODS=callMain,FS,ENV"'

mkdir -p "$out"
cp sed-4.9/sed/sed "$out/sed.mjs"
cp sed-4.9/sed/sed.wasm "$out/sed.wasm"
ls -l "$out"
