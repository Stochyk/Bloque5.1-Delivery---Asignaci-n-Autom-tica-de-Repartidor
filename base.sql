
CREATE TABLE Restaurantes (
    id_restaurante INT PRIMARY KEY AUTOINCREMENT,
    nombre VARCHAR(100) NOT NULL,
    latitud DECIMAL(9,6) NOT NULL,
    longitud DECIMAL(9,6) NOT NULL
);


CREATE TABLE Repartidores (
    id_repartidor INT PRIMARY KEY AUTOINCREMENT,
    nombre VARCHAR(100) NOT NULL,
    latitud DECIMAL(9,6) NOT NULL,
    longitud DECIMAL(9,6) NOT NULL,
    estado_repartidor VARCHAR(20) DEFAULT 'disponible' -- 'disponible', 'noDisponible'
);

CREATE TABLE Pedidos (
    id_pedido INT PRIMARY KEY AUTOINCREMENT,
    id_restaurante INT,
    pedido_activo BOOLEAN DEFAULT 1, -- 1 = Activo, 0 = Cancelado
    id_repartidor INT NULL, -- Se llena cuando se asigna
    FOREIGN KEY (id_restaurante) REFERENCES Restaurantes(id_restaurante),
    FOREIGN KEY (id_repartidor) REFERENCES Repartidores(id_repartidor)
);


INSERT INTO Restaurantes (id_restaurante, nombre, latitud, longitud) 
VALUES (1, 'Pizzería Central', -34.603722, -58.381592);


INSERT INTO Pedidos (id_pedido, id_restaurante, pedido_activo) 
VALUES (101, 1, 1);


INSERT INTO Repartidores (nombre, latitud, longitud, estado_repartidor) VALUES 
('Juan (A 1.5 km - Disponible)', -34.613000, -58.390000, 'disponible'),
('Pedro (A 2.0 km - Ocupado)', -34.620000, -58.370000, 'noDisponible'),
('Ana (A 5.5 km - Lejos)', -34.650000, -58.320000, 'disponible');