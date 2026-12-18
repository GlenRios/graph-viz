/** Texto introductorio de cada página: por qué surge el algoritmo y qué problema resuelve. */
export interface Motivation {
  /** Qué pregunta responde el algoritmo. */
  problem: string;
  /** Un caso real donde aparece. */
  example: string;
  /** Autor y año; solo se incluye si está comprobado en fuentes. */
  history?: string;
}

/** Indexado por el slug de cada algoritmo (los slugs son únicos entre categorías). */
export const motivations: Record<string, Motivation> = {
  bfs: {
    problem:
      'Dado un grafo y un vértice origen, ¿a cuántas aristas está cada vértice y por qué camino se llega a él? BFS lo responde explorando por capas: primero los vecinos del origen, después los vecinos de esos, y así sucesivamente.',
    example:
      'Contar cuántos saltos separan a dos personas en una red social, o hallar el menor número de pasos para salir de un laberinto en el que todos los pasos cuestan lo mismo.',
    history:
      'Konrad Zuse la describió en 1945 en su tesis doctoral sobre el lenguaje Plankalkül, que fue rechazada y no se publicó hasta 1972. Edward F. Moore la reinventó en 1959 para encontrar el camino más corto de salida de un laberinto, y C. Y. Lee la convirtió en un algoritmo de trazado de cableado (publicado en 1961).',
  },
  dfs: {
    problem:
      'Recorrer un grafo entero siguiendo cada camino hasta el fondo antes de retroceder. Esta forma de explorar no calcula distancias, pero el orden en que se entra y se sale de cada vértice revela la estructura del grafo: ciclos, componentes y un orden entre tareas.',
    example:
      'Una persona dentro de un laberinto que marca por dónde ya pasó y vuelve atrás al llegar a un callejón sin salida; o comprobar si un conjunto de dependencias entre módulos contiene un ciclo.',
    history:
      'Charles Pierre Trémaux estudió una versión en el siglo XIX como estrategia para resolver laberintos. En 1972, Robert Tarjan la usó como base de algoritmos de tiempo lineal para las componentes fuertemente conexas y, junto con John Hopcroft, para las biconexas.',
  },
  dijkstra: {
    problem:
      'Hallar el camino de menor costo desde un origen hasta todos los demás vértices cuando las aristas tienen pesos no negativos (distancias, tiempos, precios). Dijkstra fija siempre el vértice pendiente más cercano al origen.',
    example:
      'La ruta más corta entre dos ciudades en un mapa de carreteras, o el camino de menor latencia entre dos routers de una red.',
    history:
      'Edsger Dijkstra lo ideó en 1956, según sus palabras en unos veinte minutos, sentado en la terraza de un café. Lo usó para demostrar el ordenador ARMAC del Mathematisch Centrum calculando la ruta más corta entre dos ciudades de los Países Bajos, de Rotterdam a Groningen. Lo publicó en 1959.',
  },
  'bellman-ford': {
    problem:
      'Calcular caminos mínimos desde un origen cuando algunas aristas tienen peso negativo, caso en el que Dijkstra no sirve. Además detecta si hay un ciclo de peso negativo alcanzable, situación en la que los caminos mínimos no existen.',
    example:
      'Cambio de divisas: un ciclo de conversiones cuyo producto de tasas supera 1 es una oportunidad de arbitraje, y al tomar logaritmos se convierte en un ciclo de peso negativo.',
    history:
      'Alfonso Shimbel lo propuso por primera vez en 1955. Lester Ford (1956) y Richard Bellman (1958) lo publicaron, y Edward Moore dio una variante en 1959, por lo que a veces se llama Bellman–Ford–Moore.',
  },
  'floyd-warshall': {
    problem:
      'Obtener la distancia mínima entre todos los pares de vértices a la vez, incluso con pesos negativos si no hay ciclos negativos. Se resuelve con programación dinámica sobre qué vértices se permiten como intermedios.',
    example:
      'Construir la tabla de distancias entre todas las estaciones de una red de transporte, para consultar cualquier trayecto después en tiempo constante; o, con la versión booleana, saber qué vértice alcanza a cuál (cierre transitivo).',
    history:
      'Robert Floyd lo publicó en su forma actual en 1962. Es esencialmente el algoritmo de cierre transitivo que Bernard Roy publicó en 1959 y Stephen Warshall en 1962, por eso a veces se llama Roy–Floyd–Warshall.',
  },
  kruskal: {
    problem:
      'Conectar todos los vértices de un grafo ponderado usando el subconjunto de aristas de menor costo total: un árbol de expansión mínima. Kruskal ordena las aristas por peso y añade cada una si no cierra un ciclo.',
    example:
      'Tender cable o tuberías entre varias localidades gastando la menor longitud total posible.',
    history:
      'Joseph Kruskal lo publicó en 1956 en un artículo de tres páginas. El problema es anterior: Otakar Borůvka lo resolvió en 1926 para diseñar una red eléctrica.',
  },
  prim: {
    problem:
      'El mismo problema del árbol de expansión mínima, resuelto haciendo crecer un único árbol desde un vértice: en cada paso se añade la arista más barata que lo conecta con un vértice nuevo.',
    example:
      'Diseñar una red telefónica que conecte a todos los clientes con el menor costo de cableado.',
    history:
      'Vojtěch Jarník lo describió en 1930. Robert Prim lo publicó en 1957, con aplicación a redes telefónicas, y Dijkstra lo redescubrió en 1959; por eso también se le llama algoritmo de Jarník o de Prim–Dijkstra.',
  },
  bridges: {
    problem:
      'En una red no dirigida, ¿qué conexiones son críticas? Un puente es una arista cuya eliminación desconecta el grafo. Se encuentran en una sola pasada de DFS comparando la profundidad de cada vértice con la menor que alcanza su subárbol.',
    example:
      'Un cable de una red de comunicaciones, o una carretera cuya caída deja una zona aislada.',
    history:
      'Se calculan con la técnica de lowpoint sobre un DFS, la misma que Hopcroft y Tarjan publicaron en 1973 para las componentes biconexas.',
  },
  'articulation-points': {
    problem:
      'En una red no dirigida, ¿qué vértices son críticos? Un punto de articulación es un vértice cuya eliminación, junto con sus aristas, desconecta el grafo.',
    example:
      'Un router o una estación de la que depende que dos partes de la red sigan comunicadas.',
    history:
      'Hopcroft y Tarjan publicaron en 1973 el algoritmo de tiempo lineal basado en DFS para las componentes biconexas, que revela estos vértices.',
  },
  'bridge-tree': {
    problem:
      'Si se contrae cada componente sin puentes en un único vértice, el grafo se convierte en un árbol cuyas aristas son exactamente los puentes. Así, las preguntas sobre puentes se responden con herramientas de árboles.',
    example:
      'Saber cuántos puentes hay que cruzar entre dos puntos de una red (la longitud del camino en el árbol), o dónde añadir conexiones para que no quede ninguna conexión crítica.',
  },
  tarjan: {
    problem:
      'En un grafo dirigido, agrupar los vértices en componentes fuertemente conexas: conjuntos en los que todo vértice alcanza a todos los demás. Al contraer cada componente queda un grafo acíclico.',
    example:
      'Encontrar grupos de módulos que dependen unos de otros en círculo, o conjuntos de páginas web que se enlazan entre sí.',
    history:
      'Robert Tarjan lo publicó en 1972, en el mismo artículo en que usa DFS para hallar las componentes biconexas de un grafo no dirigido.',
  },
  kosaraju: {
    problem:
      'El mismo problema de las componentes fuertemente conexas, resuelto con dos recorridos DFS: uno en el grafo original para ordenar los vértices por tiempo de salida y otro en el grafo transpuesto.',
    example:
      'Agrupar conjuntos de tareas, módulos o páginas que se alcanzan mutuamente, con un algoritmo fácil de recordar.',
    history:
      'S. Rao Kosaraju lo propuso en 1978 sin publicarlo. Micha Sharir lo descubrió de forma independiente y lo publicó en 1981.',
  },
  '2-sat': {
    problem:
      'Decidir si se puede asignar verdadero o falso a unas variables de modo que se cumplan todas las cláusulas (a ∨ b) de dos literales. Con cláusulas más largas el problema es NP-completo, pero con dos literales se resuelve en tiempo lineal convirtiéndolo en un grafo de implicaciones.',
    example:
      'Colocar objetos que tienen dos posiciones posibles sin que se solapen, o programar clases que tienen dos franjas posibles evitando que ciertos pares coincidan.',
    history:
      'Melven Krom estudió el problema en 1967. En 1979, Aspvall, Plass y Tarjan publicaron el algoritmo de tiempo lineal basado en componentes fuertemente conexas que usa esta página.',
  },
  kahn: {
    problem:
      'Ordenar tareas con dependencias (A antes que B) de modo que todas se respeten. Solo es posible si el grafo no tiene ciclos. Kahn saca repetidamente una tarea sin dependencias pendientes.',
    example:
      'El orden de compilación de módulos que dependen unos de otros, o el orden de cursar asignaturas con prerrequisitos.',
    history:
      'Kahn lo describió en 1962 en «Topological sorting of large networks», motivado por las redes PERT de planificación de proyectos: el artículo afirma que una red de 30 000 actividades se ordena en menos de una hora de máquina en un IBM 7090.',
  },
  'topological-dfs': {
    problem:
      'El mismo orden entre tareas con dependencias, obtenido con un DFS: se anota cada vértice al terminar de explorarlo y el orden inverso es topológico. Además, una arista hacia un vértice aún en exploración delata un ciclo.',
    example:
      'Resolver el orden de instalación de paquetes que dependen unos de otros, o detectar dependencias circulares.',
    history:
      'Esta variante parece haberse descrito por primera vez por escrito en Tarjan (1976).',
  },
  'dag-shortest-paths': {
    problem:
      'Calcular caminos mínimos (o máximos) desde un origen en un grafo acíclico dirigido, incluso con pesos negativos, en tiempo lineal: se procesan los vértices en orden topológico y cada arista se relaja una sola vez.',
    example:
      'El camino crítico de un proyecto: la secuencia de tareas que fija la duración total es el camino de mayor peso en el grafo de tareas.',
  },
  'ford-fulkerson': {
    problem:
      'Calcular la mayor cantidad que se puede enviar de un origen s a un sumidero t por una red cuyas aristas tienen capacidad. Se mejora el flujo mientras exista un camino por el que aún pase algo, y al final su valor coincide con la capacidad de un corte mínimo.',
    example:
      'Cuántos litros por segundo se pueden enviar de un pozo a un depósito por una red de tuberías con distintos diámetros.',
    history:
      'T. E. Harris y F. S. Ross formularon el problema en 1954 como un modelo simplificado del tráfico ferroviario soviético. L. R. Ford y D. R. Fulkerson publicaron el método de los caminos de aumento en 1956.',
  },
  'edmonds-karp': {
    problem:
      'Ford–Fulkerson deja libre cómo elegir el camino de aumento, y con una mala elección puede tardar mucho o ni siquiera terminar si las capacidades son irracionales. Elegir siempre uno con el menor número de aristas, con BFS, da una cota que no depende de las capacidades.',
    example:
      'Los mismos problemas de redes de tuberías, de tráfico o de comunicaciones que Ford–Fulkerson, pero con una garantía de tiempo.',
    history:
      'Yefim Dinitz publicó la idea en 1970 y, de forma independiente, Jack Edmonds y Richard Karp la publicaron en 1972.',
  },
  dinic: {
    problem:
      'Acelerar el flujo máximo trabajando por fases: una BFS organiza los vértices por niveles en el grafo residual y un DFS satura de golpe todos los caminos más cortos (un flujo bloqueante). Tras cada fase, la distancia de s a t crece.',
    example:
      'Es la base de Hopcroft–Karp, que aparece más adelante: un emparejamiento bipartito es un flujo con capacidades 1.',
    history:
      'Yefim Dinitz lo concibió en 1970 y publicó su descripción ese año en Doklady Akademii Nauk SSSR. El nombre «Dinic» viene de que Shimon Even lo divulgó en sus clases pronunciando mal el apellido.',
  },
  'bipartite-check': {
    problem:
      '¿Se pueden repartir los vértices en dos grupos de modo que toda arista una vértices de grupos distintos? Es la condición previa de los algoritmos de emparejamiento y equivale a que el grafo no tenga ciclos de longitud impar.',
    example:
      'Asignar a cada tarea uno de dos turnos sin que dos tareas en conflicto compartan turno, o comprobar que una relación «trabajador–tarea» realmente tiene dos lados.',
  },
  kuhn: {
    problem:
      'Emparejar el mayor número posible de pares (trabajador, tarea) en un grafo bipartito, de modo que cada vértice esté en a lo sumo un par. Se parte del emparejamiento vacío y se mejora con caminos de aumento, uno por cada vértice del lado izquierdo.',
    example:
      'Asignar a cada trabajador una tarea que sepa hacer sin repetir tareas, cubriendo el mayor número posible de ellas.',
    history:
      'Se asocia al nombre de Harold Kuhn, que publicó en 1955 el método húngaro para el problema de asignación, apoyado en resultados de Dénes Kőnig y Jenő Egerváry.',
  },
  'hopcroft-karp': {
    problem:
      'El mismo emparejamiento máximo que Kuhn, pero más rápido en grafos grandes: en cada fase busca varios caminos de aumento de longitud mínima a la vez, y así necesita solo O(√V) fases.',
    example:
      'Elegir el mayor número de casillas ocupadas de una cuadrícula sin que dos compartan fila ni columna, que es el problema con el que empieza el artículo original.',
    history:
      'John Hopcroft y Richard Karp lo publicaron en 1973, y Alexander Karzanov lo descubrió de forma independiente ese mismo año, por eso a veces se llama Hopcroft–Karp–Karzanov.',
  },
  hungarian: {
    problem:
      'Cada trabajador tiene un costo distinto para cada tarea. El problema de asignación pide dar a cada uno una tarea distinta minimizando el costo total. El algoritmo mantiene potenciales en filas y columnas y busca la asignación solo entre las aristas ajustadas.',
    example:
      'Asignar personal a puestos, o vehículos a rutas, minimizando el costo total; la página usa una matriz de 4 trabajadores y 4 tareas.',
    history:
      'Harold Kuhn lo publicó en 1955 y lo llamó «método húngaro» porque se apoyaba en trabajos de los matemáticos húngaros Dénes Kőnig y Jenő Egerváry. James Munkres lo revisó en 1957 y observó que es de tiempo polinomial, de ahí el nombre Kuhn–Munkres. Edmonds y Karp, y de forma independiente Tomizawa, lo mejoraron hasta O(n³).',
  },
  'gale-shapley': {
    problem:
      'Emparejar dos grupos en los que cada persona ordena a las del otro grupo. No hay costos, sino preferencias, y se busca un emparejamiento estable: ningún par prefiere estar junto antes que con su pareja actual.',
    example:
      'Asignar médicos residentes a hospitales, o estudiantes a escuelas.',
    history:
      'David Gale y Lloyd Shapley lo publicaron en 1962 en «College Admissions and the Stability of Marriage», en American Mathematical Monthly. Alvin Roth mostró que el algoritmo del programa estadounidense de asignación de residentes médicos (NRMP) estaba muy relacionado con el suyo, y Shapley y Roth recibieron el Nobel de Economía en 2012.',
  },
  bst: {
    problem:
      'Mantener un conjunto de claves ordenado y poder buscar, insertar y borrar sin reordenarlo entero cada vez. Cada nodo reparte lo que queda: lo menor a su izquierda y lo mayor a su derecha, de modo que cada comparación descarta un subárbol completo. El coste es la altura del árbol, y esa altura depende del orden en que llegan las claves.',
    example:
      'Un diccionario que debe poder recorrerse en orden alfabético además de consultarse por palabra, o un índice de números de socio que crece con altas y bajas.',
    history:
      'Varios investigadores lo descubrieron de forma independiente hacia 1960, entre ellos P. F. Windley, A. D. Booth, A. J. T. Colin y T. N. Hibbard. Hibbard fue el primero en proponer el borrado que sustituye el nodo por su sucesor, que es el que se anima aquí.',
  },
  avl: {
    problem:
      'Que un árbol de búsqueda no degenere nunca en una lista. Si en cada nodo las alturas de sus dos subárboles difieren como mucho en 1, la altura total queda por debajo de 1,44·log₂(n+1), y cada inserción o borrado se repara con rotaciones locales.',
    example:
      'Hasta la versión 2.4.9 del núcleo de Linux, las áreas de memoria virtual de cada proceso (vm_area_struct) se guardaban en un árbol AVL; la 2.4.10 lo sustituyó por un árbol rojinegro.',
    history:
      'Georgy Adelson-Velsky y Evgenii Landis lo publicaron en 1962 en «An algorithm for the organization of information» (Soviet Mathematics Doklady 3, pp. 1259–1262). Es el primer árbol de búsqueda autoequilibrado.',
  },
  'red-black': {
    problem:
      'Obtener la misma garantía logarítmica que un AVL pero con un equilibrio más laxo que cueste menos de mantener: basta que ningún camino de la raíz a una hoja sea más del doble de largo que otro, y eso se consigue con un bit de color por nodo. A cambio, la búsqueda puede ser algo más lenta, y las inserciones y los borrados hacen como mucho 2 y 3 rotaciones.',
    example:
      'La documentación del núcleo de Linux cita los árboles rojinegros para las áreas de memoria virtual, los descriptores de epoll, las claves criptográficas y los paquetes del planificador HTB. Y en libstdc++, la biblioteca estándar de C++ de GCC, std::set y std::map están construidos sobre una clase de árbol rojinegro.',
    history:
      'Rudolf Bayer los introdujo en 1972 con el nombre de «árboles B binarios simétricos». Leonidas Guibas y Robert Sedgewick los reformularon en 1978 con colores, y de ahí su nombre.',
  },
  splay: {
    problem:
      'Un árbol de búsqueda que no guarda ninguna información de equilibrio, ni alturas ni colores. Cada vez que se accede a un nodo, se le sube a la raíz con rotaciones en parejas. Una operación aislada puede costar O(n), pero cualquier secuencia de m operaciones cuesta O(m log n), y los nodos que se usan a menudo quedan cerca de la raíz.',
    example:
      'La biblioteca libiberty, que se distribuye con el código de GCC y de binutils-gdb, incluye una implementación de árbol splay. Ben Pfaff comparó en 2004 árboles AVL, rojinegros y splay en software de sistema, y concluyó que cuál conviene depende de si las claves llegan en orden aleatorio o ya ordenadas.',
    history:
      'Daniel Sleator y Robert Tarjan los presentaron en 1985 en «Self-adjusting binary search trees» (Journal of the ACM 32, pp. 652–686).',
  },
  treap: {
    problem:
      'Equilibrar un árbol de búsqueda con azar en lugar de con reglas de equilibrio. Cada clave recibe una prioridad aleatoria, y el árbol tiene la forma que tendría un BST construido insertando las claves por orden decreciente de prioridad. Como el orden aleatorio no depende del de llegada, la altura esperada es logarítmica aunque las claves lleguen ya ordenadas.',
    example:
      'Un servicio que recibe claves en el orden en que llegan, por ejemplo ya ordenadas, y no puede permitirse que su árbol degenere. Además el código es corto: la inserción de esta página son 11 líneas, y el borrado, 20.',
    history:
      'Cecilia Aragon y Raimund Seidel lo describieron en 1989 (la versión completa es «Randomized search trees», Algorithmica 16, 1996). Jean Vuillemin ya había definido en 1980 los árboles cartesianos, la misma estructura con prioridades no aleatorias.',
  },
  trie: {
    problem:
      'Guardar un conjunto de palabras de forma que se pueda saber si una palabra está, y si alguna palabra empieza por un prefijo dado, con un coste que dependa de la longitud de la palabra y no de cuántas hay guardadas. Las palabras que comparten prefijo comparten también el camino que lo deletrea.',
    example:
      'Las listas de autocompletado: dado lo que el usuario lleva escrito, hay que encontrar las palabras que lo continúan. Basta bajar por el prefijo y listar lo que cuelga de ahí.',
    history:
      'René de la Briandais lo describió en 1959 en «File searching using variable length keys» (Western Joint Computer Conference). Edward Fredkin publicó «Trie Memory» en Communications of the ACM en septiembre de 1960 y le puso el nombre, tomado de retrieval.',
  },
  'suffix-tree': {
    problem:
      'Preprocesar un texto una sola vez para que, después, decidir si un patrón aparece en él cueste lo que mide el patrón y no lo que mide el texto. El árbol de sufijos es el trie de todos los sufijos del texto, con los tramos sin ramificación comprimidos en una arista.',
    example:
      'Indexar un texto largo, como una secuencia biológica, y consultar muchos patrones sobre él. Los árboles de sufijos se han usado en búsqueda e indexación de texto, estadística, compresión y alineamiento de biosecuencias.',
    history:
      'Peter Weiner dio en 1973 el primer algoritmo de construcción en tiempo lineal (llamaba a su estructura «position tree»). Edward McCreight publicó en 1976 «A space-economical suffix tree construction algorithm» (Journal of the ACM 23(2)), que usa menos memoria. Esko Ukkonen presentó en 1995 «On-line construction of suffix trees» (Algorithmica 14), el algoritmo de esta página: lee el texto de izquierda a derecha, símbolo a símbolo.',
  },
  'segment-tree': {
    problem:
      'Dado un arreglo que cambia, responder sumas, mínimos o máximos sobre un rango cualquiera, y también cambiar un valor, sin recorrer el rango entero cada vez. Cada nodo resume un segmento y un rango se arma con pocos nodos disjuntos.',
    example:
      'Un registro de ventas por día con cambios frecuentes en el que se pregunta cuánto se vendió entre dos fechas, o el valor máximo entre dos posiciones de una serie.',
    history:
      'Jon Bentley lo introdujo en 1977 en el informe técnico «Solutions to Klee\'s rectangle problems» (Carnegie-Mellon), para calcular el área de la unión de rectángulos barriendo el plano con una recta. La estructura de Bentley guarda segmentos de recta; la versión de esta página, que guarda sumas de un arreglo, es la que se usa para consultas de rango.',
  },
  fenwick: {
    problem:
      'Mantener sumas de prefijos de una tabla de valores que se actualiza continuamente: poder cambiar un valor y preguntar la suma de las primeras i posiciones, ambas en O(log n), con un solo arreglo y sin punteros.',
    example:
      'La compresión aritmética adaptativa, que necesita mantener la tabla de frecuencias acumuladas de los símbolos y actualizarla cada vez que se codifica uno.',
    history:
      'Peter M. Fenwick la describió en 1994 en «A new data structure for cumulative frequency tables» (Software: Practice and Experience 24(3)), con el nombre «Binary Indexed Tree». Boris Ryabko había propuesto la estructura en 1989 y publicó una modificación en 1992.',
  },
  'sparse-table': {
    problem:
      'Responder consultas de mínimo en un rango de un arreglo que no cambia, en tiempo constante, a cambio de precalcular una tabla de O(n log n) celdas. No es un árbol: sus celdas forman un grafo acíclico de intervalos.',
    example:
      'El mínimo de un rango (RMQ) es la pieza de la reducción del ancestro común más bajo (LCA) de un árbol: ambos problemas son equivalentes en tiempo lineal. La tabla dispersa es la solución sencilla de preprocesamiento O(n log n) y consulta O(1).',
    history:
      'Bender y Farach-Colton la presentan en «The LCA problem revisited» (LATIN 2000) como el algoritmo sencillo de RMQ con preprocesamiento O(n log n) y consulta O(1), antes de mejorar el preprocesamiento a O(n). Sobre quién la inventó no hay una fuente comprobada, así que no se atribuye.',
  },
  'lca-binary-lifting': {
    problem:
      'Dado un árbol enraizado y muchas consultas de dos vértices u y v, ¿cuál es su ancestro común más bajo, es decir, el vértice más profundo que es antecesor de los dos? Subir de uno en uno cuesta O(n) por consulta. Binary lifting guarda para cada vértice sus antecesores a 1, 2, 4, 8… pasos y sube con un salto por bit.',
    example:
      'La distancia entre dos vértices de un árbol: profundidad(u) + profundidad(v) − 2·profundidad(lca(u, v)). En el diseño de compiladores se introdujo la idea de preprocesar la taxonomía de herencia de objetos para responder rápido consultas de LCA.',
    history:
      'El problema del ancestro común más bajo lo definieron Alfred Aho, John Hopcroft y Jeffrey Ullman en 1973. La técnica de los punteros de salto, que preprocesa en O(n log n) y responde en O(log n), se conoce como jump pointer algorithm. Sobre quién introdujo exactamente esta variante no hay una fuente comprobada, así que no se atribuye.',
  },
  'lca-euler-tour': {
    problem:
      'Responder consultas de LCA en O(1) después de preprocesar el árbol. Se reduce a un problema de mínimo de rango: en el recorrido de Euler, el LCA de u y v es el vértice de menor profundidad entre las primeras apariciones de u y v, y una tabla dispersa responde ese mínimo con dos lecturas.',
    example:
      'Muchos problemas sobre cadenas se resuelven con consultas de ancestro común más bajo sobre el árbol de sufijos.',
    history:
      'Dov Harel y Robert Tarjan dieron en 1984 («Fast algorithms for finding nearest common ancestors», SIAM Journal on Computing 13) la primera estructura con preprocesamiento O(n) y consulta O(1). Baruch Schieber y Uzi Vishkin la simplificaron en 1988. Michael Bender y Martín Farach-Colton presentaron en 2000 un algoritmo muy simple, «The LCA problem revisited», que reduce LCA a RMQ y es una secuencialización de un algoritmo PRAM anterior de Berkman, Breslauer, Galil, Schieber y Vishkin. La versión de esta página, con tabla dispersa, tiene preprocesamiento O(n log n).',
  },
  'dsu-naive': {
    problem:
      'Mantener una partición de n elementos en conjuntos disjuntos que se van fundiendo, y poder preguntar si dos elementos están en el mismo conjunto. Cada conjunto se guarda como un árbol de punteros al padre y su raíz lo identifica.',
    example:
      'Mantener las componentes conexas de un grafo mientras se le añaden aristas, y el algoritmo de Kruskal para el árbol de expansión mínima. El problema original era distinto: compilar las declaraciones EQUIVALENCE, DIMENSION y COMMON de Fortran, donde hay que agrupar variables que comparten almacenamiento.',
    history:
      'Bernard Galler y Michael Fischer publicaron «An improved equivalence algorithm» en Communications of the ACM 7(5), en mayo de 1964. Su algoritmo se basa en una estructura de árbol y, según su resumen, redujo el tiempo de cómputo en un 40 % respecto de un algoritmo anterior.',
  },
  'dsu-by-size': {
    problem:
      'El DSU ingenuo puede degenerar en un camino de n elementos y hacer lenta cada búsqueda. La unión por tamaño decide quién cuelga de quién: la raíz del conjunto más pequeño se cuelga de la del más grande, y así la altura nunca pasa de log2 n.',
    example:
      'Conectividad incremental: se añaden conexiones una a una (cables, carreteras, aristas) y después de cada una se pregunta si dos puntos ya están conectados.',
    history:
      'No he encontrado una fuente que atribuya a un autor concreto la unión por tamaño, así que no se atribuye. La cota logarítmica de esta página se demuestra directamente en la teoría.',
  },
  'dsu-path-compression': {
    problem:
      'Reducir aún más el coste: la unión por rango mantiene los árboles bajos y la compresión de caminos los aplana a medida que se buscan, colgando cada nodo del camino directamente de la raíz. Juntas, el coste amortizado por operación es casi constante.',
    example:
      'Percolación en una malla y etiquetado de componentes en física (el algoritmo de Hoshen–Kopelman), la inferencia de tipos de Hindley–Milner, la equivalencia de autómatas finitos y el algoritmo de Kruskal.',
    history:
      'Hopcroft y Ullman acotaron en 1973 el coste por operación en O(log* n). Robert Tarjan publicó en 1975 «Efficiency of a good but not linear set union algorithm» (Journal of the ACM 22(2)), con la cota Θ(α(n)), con α la inversa de la función de Ackermann. Fredman y Saks demostraron después, en 1989 («The cell probe complexity of dynamic data structures»), que no se puede mejorar en el modelo de sondeo de celdas.',
  },
  'small-to-large': {
    problem:
      'Dado un árbol enraizado con un color en cada vértice, responder para cada vértice una pregunta sobre los colores de su subárbol (aquí, qué colores son los más frecuentes) sin recalcular cada subárbol desde cero, que cuesta Θ(n²) en un camino. Cada vértice conserva un mapa de colores a frecuencias, se queda con el mapa mayor de sus hijos y le pasa las entradas de los demás, que son pocas.',
    example:
      'Problemas de concurso como el 600E «Lomsat gelral» de Codeforces (la suma de los colores más frecuentes de cada subárbol, el de esta página) y el 1139 de CSES (el número de colores distintos de cada subárbol).',
    history:
      'No he encontrado una fuente que atribuya a un autor concreto el principio de pasar siempre lo pequeño a lo grande, que es el mismo de la unión por tamaño del DSU con listas enlazadas (unas notas de la Universidad de Yale lo describen así), así que no se atribuye. En Codeforces, el tutorial «Sack (dsu on tree)» de Arpa presenta esta versión con mapas como la fácil de programar, con coste O(n log² n), junto a otros estilos de O(n log n).',
  },
  'dsu-on-tree': {
    problem:
      'El mismo problema que la página anterior, pero evitando el factor logarítmico de los mapas: una sola bolsa de contadores indexada por color, que se reutiliza de un vértice a otro. Se conserva el trabajo hecho para el hijo de subárbol mayor y solo se recorren a mano los subárboles de los demás hijos, cada vértice una vez por cada arista ligera de su camino a la raíz.',
    example:
      'Problemas de concurso de la lista de ese tutorial, como el 600E «Lomsat gelral», el 570D «Tree Requests», el 375D «Tree and Queries» y el 1009F «Dominant Indices» de Codeforces.',
    history:
      'Arpa publicó en Codeforces el tutorial «Sack (dsu on tree)»; las revisiones más antiguas que he visto son del 24 de abril de 2016. Cuenta que en Irán la técnica se llama «Guni», que significa «saco» (sack), y da las gracias a PrinceOfPersia por habérsela enseñado. Entre los estilos de código que presenta hay uno «al estilo de la descomposición heavy-light» de coste O(n log n). No he encontrado una fuente que date el origen de la técnica, así que no se atribuye.',
  },
  'centroid-decomposition': {
    problem:
      'En un árbol, una consulta que recorra el camino entre dos vértices cuesta Θ(n) si el árbol es largo. La descomposición por centroides lo reorganiza en un árbol de altura logarítmica: se elige un vértice que deja trozos de a lo sumo la mitad del tamaño, se retira, y se repite en cada trozo. Así, todo camino entre dos vértices pasa por un antecesor común de ambos en el nuevo árbol, y las consultas se reducen a mirar log n antecesores.',
    example:
      'Problemas de concurso como el 321C «Ciel the Commander» de Codeforces (asignar a cada vértice una letra de la A a la Z de modo que entre dos vértices con la misma letra haya otro con una letra mayor), que se puede resolver dando a cada vértice la letra de su nivel en el árbol de centroides (la A al centroide de todo el árbol, la B a los de los trozos, y así), porque el camino entre dos vértices del mismo nivel pasa por un antecesor común de nivel menor.',
    history:
      'La existencia del centroide la probó Camille Jordan en 1869: todo árbol tiene un vértice que lo parte en componentes de a lo sumo la mitad de su tamaño. El árbol de centroides tiene altura a lo sumo log2 n + 1 y se calcula en O(n log n); existen algoritmos que lo calculan en O(n), como el de Brodal, Fagerberg, Pedersen y Östlin (ICALP 2001). No he encontrado una fuente que atribuya a un autor concreto su uso para consultas sobre árboles, así que no se atribuye.',
  },
  'centroid-nearest-marked': {
    problem:
      'Mantener un conjunto de vértices marcados de un árbol, que solo crece, y responder cuál es la distancia de un vértice dado al marcado más cercano. Recorrer el árbol en cada consulta cuesta Θ(n). Con los centroides, cada centroide recuerda la distancia a su marcado más cercano, y una consulta mira solo los log n antecesores centroides del vértice.',
    example:
      'El problema 342E «Xenia and Tree» de Codeforces: todos los vértices son azules salvo el 1, que es rojo; hay consultas que pintan de rojo un vértice azul y consultas de la distancia al vértice rojo más cercano. Es el de esta página.',
    history:
      'No he encontrado una fuente que atribuya a un autor concreto esta aplicación, así que no se atribuye. La corrección se demuestra en la teoría con el lema del separador.',
  },
  'hld-path-queries': {
    problem:
      'Responder, sobre un árbol con un valor en cada vértice, el máximo (o la suma) de los valores de un camino entre dos vértices, con cambios de valor entre consulta y consulta. Un árbol de segmentos hace esto sobre un arreglo, pero un camino de un árbol no es un tramo de un arreglo. La descomposición heavy-light numera los vértices para que todo camino se parta en O(log n) tramos de posiciones consecutivas.',
    example:
      'Los árboles dinámicos (link/cut trees) de Sleator y Tarjan, que se emplean en algoritmos de flujo; en concursos, los problemas de consultas de camino con actualizaciones sobre un árbol.',
    history:
      'Daniel Sleator y Robert Tarjan emplean la partición en aristas pesadas y ligeras en «A data structure for dynamic trees» (STOC 1981, pp. 114–122; Journal of Computer and System Sciences, 1983), dentro del análisis amortizado de los árboles dinámicos. Harel y Tarjan la usaron en 1984 para el antecesor común más bajo. La cota de a lo sumo log2 n aristas ligeras por camino a la raíz se demuestra en la teoría.',
  },
};
