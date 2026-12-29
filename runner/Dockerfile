FROM python:3.12-slim
ENV OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 MKL_NUM_THREADS=1 PYTHONHASHSEED=0 MPLBACKEND=Agg HOME=/tmp
RUN pip install --upgrade pip==25.3
RUN pip --timeout 35 --resume-retries 15 install --no-cache-dir numpy==2.2.6 matplotlib==3.10.3
ARG TORCH=0
RUN if [ "$TORCH" = 1 ]; then pip --timeout 180 install --no-cache-dir torch==2.8.0+cpu --index-url https://download.pytorch.org/whl/cpu; fi
USER 65534:65534
WORKDIR /tmp
ENTRYPOINT ["python","-B","-u","-c"]
