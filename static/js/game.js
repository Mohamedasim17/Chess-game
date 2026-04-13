var board = null;
var game = new Chess();
var $status = $('#status');
var $pgn = $('#pgn');

// Path for the piece images
var pieceImgBase = 'https://chessboardjs.com/img/chesspieces/wikipedia/';

/* --- NEW: HIGHLIGHTING LOGIC --- */

function removeGreySquares () {
  $('#myBoard .square-55d63').removeClass('highlight-hint');
}

function greySquare (square) {
  var $square = $('#myBoard .square-' + square);
  $square.addClass('highlight-hint');
}

// Shows legal moves when hovering over a piece
function onMouseoverSquare (square, piece) {
  // Get list of possible moves for this square
  var moves = game.moves({
    square: square,
    verbose: true
  });

  // Exit if no moves available
  if (moves.length === 0) return;

  // Highlight the square being hovered
  greySquare(square);

  // Highlight all possible target squares
  for (var i = 0; i < moves.length; i++) {
    greySquare(moves[i].to);
  }
}

function onMouseoutSquare (square, piece) {
  removeGreySquares();
}

/* --- CAPTURED PIECES LOGIC --- */

function addCapturedPiece(move) {
    if (!move.captured) return;

    // The captured piece color is opposite of the person who moved
    var color = move.color === 'w' ? 'b' : 'w'; 
    var pieceUpper = move.captured.toUpperCase();
    var fileName = color + pieceUpper + '.png';
    var imgTag = '<img src="' + pieceImgBase + fileName + '">';
    
    // If a black piece was captured (by White), put it in 'Black Lost' box
    if (color === 'b') {
        $('#captured-black').append(imgTag);
    } else {
        $('#captured-white').append(imgTag);
    }
}

/* --- CORE GAMEPLAY --- */

function onDragStart (source, piece, position, orientation) {
  if (game.game_over()) return false;

  if ((game.turn() === 'w' && piece.search(/^b/) !== -1) ||
      (game.turn() === 'b' && piece.search(/^w/) !== -1)) {
    return false;
  }
}

function onDrop (source, target) {
  removeGreySquares();

  var move = game.move({
    from: source,
    to: target,
    promotion: 'q' 
  });

  if (move === null) return 'snapback';

  // Trigger the sidebar update if a piece was taken
  addCapturedPiece(move);
  
  updateStatus();
}

function onSnapEnd () {
  board.position(game.fen());
}

function updateStatus () {
  var status = '';
  var moveColor = game.turn() === 'b' ? 'Black' : 'White';

  if (game.in_checkmate()) {
    status = 'Game over, ' + moveColor + ' is in checkmate.';
  } else if (game.in_draw()) {
    status = 'Game over, drawn position';
  } else {
    status = moveColor + ' to move';
    if (game.in_check()) {
      status += ', ' + moveColor + ' is in check';
    }
  }

  $status.html(status);
  $pgn.html(game.pgn());
}

/* --- BOARD CONFIGURATION --- */

var config = {
  draggable: true,
  position: 'start',
  onDragStart: onDragStart,
  onDrop: onDrop,
  onSnapEnd: onSnapEnd,
  onMouseoutSquare: onMouseoutSquare,
  onMouseoverSquare: onMouseoverSquare, // Link the highlighting
  pieceTheme: pieceImgBase + '{piece}.png'
};

board = ChessBoard('myBoard', config);
updateStatus();