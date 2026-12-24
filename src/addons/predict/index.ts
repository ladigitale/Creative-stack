/** Addon predict : entraîner un modèle de prédiction dans le navigateur, puis l'utiliser. */
export { SonicTrain, readTrainSettings, type TrainState, type TrainSettings } from "./train-element";
export { SonicPredict, type PredictState } from "./predict";
export { Trainer, type TrainOptions } from "./train";
export { loadModel, predictRow, toModel, MODEL_FORMAT, type Model, type Prediction } from "./model";
export { parseCsv } from "./csv";
export { prepare, detectTask, split, type Dataset, type Feature } from "./data";
export { evaluate, permutationImportance, type Metrics } from "./metrics";
export { SonicNeural, NEURAL_PARAMS, type NeuralState } from "./neural";
export { Neural, NeuralTrainer, loadNeural, NEURAL_FORMAT, type NeuralModel, type NeuralExample } from "./neural-core";
export { SonicCluster, CLUSTER_PARAMS, type ClusterState, type ClusterItem, type ClusterGroup, type ClusterNear } from "./cluster";
export { ClusterRun, prepareCluster, encodeCluster, nearestRows, place, type ClusterOptions, type ClusterResult } from "./cluster-core";
