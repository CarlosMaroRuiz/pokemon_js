export class MoveService {
  async getMovesDetails(moves, limit = 20) {
    if (!moves || !moves.length) return [];
    
  
    const movesToLoad = moves.slice(0, limit);
    

    const movesPromises = movesToLoad.map(async (moveInfo) => {
      try {
        const response = await fetch(moveInfo.move.url);
        const moveData = await response.json();
        
        // Datos básicos del movimiento
        return {
          id: moveData.id,
          name: moveData.name,
          type: moveData.type.name,
          power: moveData.power || '-',
          accuracy: moveData.accuracy || '-',
          pp: moveData.pp || '-',
          damageClass: moveData.damage_class.name
        };
      } catch (error) {
        return null;
      }
    });
    
    // Esperar a que se resuelvan todas las promesas
    const movesResults = await Promise.all(movesPromises);
    
    // Filtrar resultados nulos
    return movesResults.filter(move => move !== null);
  }
  
  sortMoves(moves, sortBy) {
    const sortedMoves = [...moves];
    
    switch (sortBy) {
      case 'name':
        sortedMoves.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'power':
        sortedMoves.sort((a, b) => {
          const powerA = a.power === '-' ? -1 : parseInt(a.power);
          const powerB = b.power === '-' ? -1 : parseInt(b.power);
          return powerB - powerA; // Mayor a menor
        });
        break;
      case 'accuracy':
        sortedMoves.sort((a, b) => {
          const accuracyA = a.accuracy === '-' ? -1 : parseInt(a.accuracy);
          const accuracyB = b.accuracy === '-' ? -1 : parseInt(b.accuracy);
          return accuracyB - accuracyA; // Mayor a menor
        });
        break;
      case 'pp':
        sortedMoves.sort((a, b) => {
          const ppA = a.pp === '-' ? -1 : parseInt(a.pp);
          const ppB = b.pp === '-' ? -1 : parseInt(b.pp);
          return ppB - ppA; // Mayor a menor
        });
        break;
    }
    
    return sortedMoves;
  }
}