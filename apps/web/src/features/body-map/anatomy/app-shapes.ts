import type { AnatomyShape } from "./male-shapes";

// Shapes drawn for Rehavelis, not from Open-Muscle-Map. The back of the neck
// and the heel have no shapes in that artwork, so simplified areas are added for
// the neck and heel pain locations (D-91). They are areas of the skin surface, not muscles,
// and follow the drawing's style: rounded, with a small gap to their neighbours.
// Coordinates are canvas coordinates (ANATOMY_CANVAS), back view.

const CANVAS = "translate(0 0) scale(1)";

export const appShapes: AnatomyShape[] = [
  {
    view: "back",
    kind: "muscle_group",
    muscleId: "neck_back",
    side: null,
    subregion: "middle",
    transform: CANVAS,
    pathTransform: null,
    d: "M931.5 141.0 C933.3 141.0 935.9 142.7 937.0 145.0 C938.1 147.3 938.0 151.8 938.0 155.0 C938.0 158.2 938.1 162.0 937.0 164.0 C935.9 166.0 933.3 167.0 931.5 167.0 C929.7 167.0 927.1 166.0 926.0 164.0 C924.9 162.0 925.0 158.2 925.0 155.0 C925.0 151.8 924.9 147.3 926.0 145.0 C927.1 142.7 929.7 141.0 931.5 141.0 Z",
  },
  {
    view: "back",
    kind: "muscle_group",
    muscleId: "neck_back",
    side: "left",
    subregion: "side",
    transform: CANVAS,
    pathTransform: null,
    d: "M889.0 144.0 C891.7 142.5 899.8 142.0 905.0 142.0 C910.2 142.0 917.3 141.8 920.0 144.0 C922.7 146.2 921.0 151.5 921.0 155.0 C921.0 158.5 921.7 162.3 920.0 165.0 C918.3 167.7 913.3 168.5 911.0 171.0 C908.7 173.5 907.3 176.8 906.0 180.0 C904.7 183.2 904.3 186.8 903.0 190.0 C901.7 193.2 899.2 199.7 898.0 199.0 C896.8 198.3 896.3 190.5 896.0 186.0 C895.7 181.5 896.5 176.3 896.0 172.0 C895.5 167.7 894.2 163.5 893.0 160.0 C891.8 156.5 889.7 153.7 889.0 151.0 C888.3 148.3 886.3 145.5 889.0 144.0 Z",
  },
  {
    view: "back",
    kind: "muscle_group",
    muscleId: "neck_back",
    side: "right",
    subregion: "side",
    transform: CANVAS,
    pathTransform: null,
    d: "M974.0 151.0 C973.3 153.7 971.2 156.5 970.0 160.0 C968.8 163.5 967.5 167.7 967.0 172.0 C966.5 176.3 967.3 181.5 967.0 186.0 C966.7 190.5 966.2 198.3 965.0 199.0 C963.8 199.7 961.3 193.2 960.0 190.0 C958.7 186.8 958.3 183.2 957.0 180.0 C955.7 176.8 954.3 173.5 952.0 171.0 C949.7 168.5 944.7 167.7 943.0 165.0 C941.3 162.3 942.0 158.5 942.0 155.0 C942.0 151.5 940.3 146.2 943.0 144.0 C945.7 141.8 952.8 142.0 958.0 142.0 C963.2 142.0 971.3 142.5 974.0 144.0 C976.7 145.5 974.7 148.3 974.0 151.0 Z",
  },
  {
    view: "back",
    kind: "muscle_group",
    muscleId: "heel",
    side: "left",
    subregion: null,
    transform: CANVAS,
    pathTransform: null,
    d: "M864.5 1119.0 C868.3 1119.0 873.2 1119.8 876.0 1122.0 C878.8 1124.2 880.3 1128.0 881.0 1132.0 C881.7 1136.0 881.5 1142.2 880.0 1146.0 C878.5 1149.8 874.6 1153.2 872.0 1155.0 C869.4 1156.8 867.0 1157.0 864.5 1157.0 C862.0 1157.0 859.6 1156.8 857.0 1155.0 C854.4 1153.2 850.5 1149.8 849.0 1146.0 C847.5 1142.2 847.3 1136.0 848.0 1132.0 C848.7 1128.0 850.2 1124.2 853.0 1122.0 C855.8 1119.8 860.7 1119.0 864.5 1119.0 Z",
  },
  {
    view: "back",
    kind: "muscle_group",
    muscleId: "heel",
    side: "right",
    subregion: null,
    transform: CANVAS,
    pathTransform: null,
    d: "M1010.0 1122.0 C1012.8 1124.2 1014.3 1128.0 1015.0 1132.0 C1015.7 1136.0 1015.5 1142.2 1014.0 1146.0 C1012.5 1149.8 1008.6 1153.2 1006.0 1155.0 C1003.4 1156.8 1001.0 1157.0 998.5 1157.0 C996.0 1157.0 993.6 1156.8 991.0 1155.0 C988.4 1153.2 984.5 1149.8 983.0 1146.0 C981.5 1142.2 981.3 1136.0 982.0 1132.0 C982.7 1128.0 984.2 1124.2 987.0 1122.0 C989.8 1119.8 994.7 1119.0 998.5 1119.0 C1002.3 1119.0 1007.2 1119.8 1010.0 1122.0 Z",
  },
];
