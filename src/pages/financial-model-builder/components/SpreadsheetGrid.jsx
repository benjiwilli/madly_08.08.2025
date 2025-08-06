import React, { useState, useRef, useEffect, useCallback } from 'react';
import Icon from '../../../components/AppIcon';
import { formulaEvaluator } from '../../../utils/formulaEvaluator';
import realtimeCollaboration from '../../../utils/realtime';
import { useAuth } from '../../../contexts/AuthContext';
import { Badge } from '../../../components/ui/Badge';
import { Avatar, AvatarFallback } from '../../../components/ui/Avatar';
import { evaluateFormula, formatDisplay, colIndexToName, cellKey as makeCellKey } from '../../../utils/modeling';
import { enhancedFormulaEvaluator } from '../../../utils/enhancedFormulaEvaluator';

const SpreadsheetGrid = ({ 
  data, 
  onCellChange, 
  onCellSelect, 
  activeCell, 
  selectedRange,
  onRangeSelect,
  namedRanges = {},
  modelId = 'default-model' // Financial model ID for collaboration
}) => {
  const { user } = useAuth();
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionStart, setSelectionStart] = useState(null);
  const [collaborators, setCollaborators] = useState([]);
  const [userCursors, setUserCursors] = useState({});
  const [editingUsers, setEditingUsers] = useState({});
  const gridRef = useRef(null);
  const cellRefs = useRef({});
  const collaborationChannel = useRef(null);

  // Generate column headers (A, B, C, ..., Z, AA, AB, ...)
  const generateColumnHeader = (index) => colIndexToName(index);

  // Generate initial data structure
  const rows = 50;
  const cols = 26;
  
  const initializeData = () => {
    if (data && Object.keys(data)?.length > 0) return data;
    
    const initialData = {};
    for (let row = 1; row <= rows; row++) {
      for (let col = 0; col < cols; col++) {
        const colHeader = generateColumnHeader(col);
        const cellKey = `${colHeader}${row}`;
        initialData[cellKey] = {
          value: '',
          formula: '',
          type: 'text',
          style: {}
        };
      }
    }
    return initialData;
  };

  const [gridData, setGridData] = useState(initializeData());

  // Initialize real-time collaboration
  useEffect(() => {
    if (!user || !modelId) return;

    const initializeCollaboration = async () => {
      try {
        await realtimeCollaboration.initialize();
        collaborationChannel.current = realtimeCollaboration.joinWorkspace(
          `financial-model-${modelId}`, 
          user.id, 
          user.email
        );

        // Set up collaboration event handlers
        realtimeCollaboration.on('document-edit', handleRemoteEdit);
        realtimeCollaboration.on('cursor-move', handleRemoteCursorMove);
        realtimeCollaboration.on('user-typing', handleRemoteTyping);
        realtimeCollaboration.on('presence-update', handlePresenceUpdate);
        realtimeCollaboration.on('user-joined', handleUserJoined);
        realtimeCollaboration.on('user-left', handleUserLeft);

      } catch (error) {
        console.error('Failed to initialize collaboration:', error);
      }
    };

    initializeCollaboration();

    return () => {
      if (modelId) {
        realtimeCollaboration.leaveWorkspace(`financial-model-${modelId}`);
      }
      // Clean up event listeners
      realtimeCollaboration.off('document-edit', handleRemoteEdit);
      realtimeCollaboration.off('cursor-move', handleRemoteCursorMove);
      realtimeCollaboration.off('user-typing', handleRemoteTyping);
      realtimeCollaboration.off('presence-update', handlePresenceUpdate);
      realtimeCollaboration.off('user-joined', handleUserJoined);
      realtimeCollaboration.off('user-left', handleUserLeft);
    };
  }, [user, modelId]);

  // Sync with parent data when it changes
  useEffect(() => {
    if (data && Object.keys(data)?.length > 0) {
      setGridData(data);
    }
  }, [data]);

  // Collaboration event handlers
  const handleRemoteEdit = useCallback((payload) => {
    if (payload.userId === user?.id) return; // Ignore our own edits
    
    const { cellKey, value, userId, userName } = payload;
    setGridData(prev => ({
      ...prev,
      [cellKey]: {
        ...prev[cellKey],
        value,
        formula: value?.startsWith('=') ? value : '',
        lastModifiedBy: { id: userId, name: userName }
      }
    }));

    // Show brief indicator of who made the change
    setEditingUsers(prev => ({
      ...prev,
      [cellKey]: { userId, userName, timestamp: Date.now() }
    }));

    // Remove indicator after 3 seconds
    setTimeout(() => {
      setEditingUsers(prev => {
        const updated = { ...prev };
        delete updated[cellKey];
        return updated;
      });
    }, 3000);
  }, [user]);

  const handleRemoteCursorMove = useCallback((payload) => {
    if (payload.userId === user?.id) return;
    
    const { position, userId, userName } = payload;
    setUserCursors(prev => ({
      ...prev,
      [userId]: { position, userName, timestamp: Date.now() }
    }));
  }, [user]);

  const handleRemoteTyping = useCallback((payload) => {
    if (payload.userId === user?.id) return;
    
    const { isTyping, userId, userName } = payload;
    setEditingUsers(prev => ({
      ...prev,
      [`typing-${userId}`]: isTyping ? { userId, userName, isTyping: true } : undefined
    }));
  }, [user]);

  const handlePresenceUpdate = useCallback((users) => {
    setCollaborators(users);
  }, []);

  const handleUserJoined = useCallback((userData) => {
    console.log('User joined collaboration:', userData.user_name);
  }, []);

  const handleUserLeft = useCallback((userData) => {
    console.log('User left collaboration:', userData.user_name);
    // Clean up user cursors and editing indicators
    setUserCursors(prev => {
      const updated = { ...prev };
      delete updated[userData.user_id];
      return updated;
    });
  }, []);

  const handleCellClick = (row, col) => {
    const colHeader = generateColumnHeader(col);
    const cellKey = `${colHeader}${row}`;
    
    if (!isSelecting) {
      onCellSelect({ row, column: colHeader, key: cellKey });
      
      // Broadcast cursor position to collaborators
      if (modelId && user) {
        realtimeCollaboration.sendCursorMove(`financial-model-${modelId}`, {
          cellKey,
          row,
          column: colHeader,
          userName: user.email,
          position: { cellKey, row, column: colHeader }
        });
      }
    }
  };

  const handleCellDoubleClick = (row, col) => {
    const colHeader = generateColumnHeader(col);
    const cellKey = `${colHeader}${row}`;
    const cellRef = cellRefs?.current?.[cellKey];
    
    if (cellRef) {
      cellRef?.focus();
      cellRef?.select();
    }
  };

  const handleCellChange = (row, col, value) => {
    const colHeader = generateColumnHeader(col);
    const cellKey = `${colHeader}${row}`;
    
    const updatedData = {
      ...gridData,
      [cellKey]: {
        ...gridData?.[cellKey],
        value: value,
        formula: value?.startsWith('=') ? value : '',
        lastModifiedBy: { id: user?.id, name: user?.email }
      }
    };
    
    setGridData(updatedData);
    onCellChange(cellKey, value);
    
    // Broadcast change to collaborators
    if (modelId && user) {
      realtimeCollaboration.sendDocumentEdit(`financial-model-${modelId}`, {
        cellKey,
        value,
        row,
        column: colHeader,
        userName: user.email,
        changeType: 'cell-edit'
      });
    }
  };

  const handleKeyDown = (e, row, col) => {
    const colHeader = generateColumnHeader(col);
    
    switch (e?.key) {
      case 'Enter':
        e?.preventDefault();
        if (row < rows) {
          handleCellClick(row + 1, col);
        }
        break;
      case 'Tab':
        e?.preventDefault();
        if (col < cols - 1) {
          handleCellClick(row, col + 1);
        }
        break;
      case 'ArrowUp':
        e?.preventDefault();
        if (row > 1) {
          handleCellClick(row - 1, col);
        }
        break;
      case 'ArrowDown':
        e?.preventDefault();
        if (row < rows) {
          handleCellClick(row + 1, col);
        }
        break;
      case 'ArrowLeft':
        e?.preventDefault();
        if (col > 0) {
          handleCellClick(row, col - 1);
        }
        break;
      case 'ArrowRight':
        e?.preventDefault();
        if (col < cols - 1) {
          handleCellClick(row, col + 1);
        }
        break;
      default:
        break;
    }
  };

  const getCellValueByKey = useCallback((key) => {
    const cellData = gridData?.[key];
    if (!cellData) return '';
    
    // Update the enhanced formula evaluator with current data
    enhancedFormulaEvaluator.setCellData(gridData);
    
    if (cellData.value && typeof cellData.value === 'string' && cellData.value.startsWith('=')) {
      const res = enhancedFormulaEvaluator.evaluateFormula(cellData.value, key);
      return res !== '#ERROR!' ? res : cellData.value;
    }
    if (cellData.formula && cellData.formula.startsWith('=')) {
      const res = enhancedFormulaEvaluator.evaluateFormula(cellData.formula, key);
      return res !== '#ERROR!' ? res : cellData.formula;
    }
    return cellData.value ?? '';
  }, [gridData, namedRanges]);

  const getCellValue = (row, col) => {
    const key = makeCellKey(row, col);
    return getCellValueByKey(key);
  };

  const isCellActive = (row, col) => {
    if (!activeCell) return false;
    const colHeader = generateColumnHeader(col);
    return activeCell?.row === row && activeCell?.column === colHeader;
  };

  const formatCellValue = (raw, cell) => {
    const displayFormat = cell?.displayFormat;
    if (displayFormat) return formatDisplay(raw, displayFormat);
    return typeof raw === 'number' ? raw : String(raw ?? '');
  };

  return (
    <div className="flex-1 overflow-auto bg-background" ref={gridRef}>
      {/* Collaboration Status Bar */}
      {collaborators?.length > 0 && (
        <div className="sticky top-0 z-30 bg-primary/5 border-b border-primary/20 px-4 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-sm font-medium text-blue-800">
                {collaborators.length} user{collaborators.length > 1 ? 's' : ''} collaborating:
              </span>
              <div className="flex items-center space-x-2">
                {collaborators.slice(0, 5).map((collaborator, index) => (
                  <div key={index} className="flex items-center space-x-1">
                    <Avatar className="w-6 h-6">
                      <AvatarFallback className="text-xs bg-primary/50 text-white">
                        {collaborator.user_name?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm text-primary">
                      {collaborator.user_name}
                    </span>
                    {collaborator.is_editing && (
                      <Badge variant="secondary" className="text-xs">
                        <Icon name="Edit3" size={10} className="mr-1" />
                        Editing
                      </Badge>
                    )}
                  </div>
                ))}
                {collaborators.length > 5 && (
                  <span className="text-sm text-primary">
                    +{collaborators.length - 5} more
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-xs text-primary">Live</span>
            </div>
          </div>
        </div>
      )}
      
      <div className="inline-block min-w-full">
        <table className="border-collapse">
          <thead className="sticky top-0 bg-muted z-10">
            <tr>
              {/* Corner cell */}
              <th className="w-12 h-8 border border-border bg-muted text-xs font-medium text-muted-foreground text-center">
                <Icon name="Grid3x3" size={12} />
              </th>
              {/* Column headers */}
              {Array.from({ length: cols }, (_, col) => (
                <th
                  key={col}
                  className="min-w-[100px] h-8 border border-border bg-muted text-xs font-medium text-muted-foreground text-center px-2"
                >
                  {generateColumnHeader(col)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, rowIndex) => {
              let row = rowIndex + 1;
              return (
                <tr key={row}>
                  {/* Row header */}
                  <td className="w-12 h-8 border border-border bg-muted text-xs font-medium text-muted-foreground text-center sticky left-0 z-10">
                    {row}
                  </td>
                  {/* Data cells */}
                  {Array.from({ length: cols }, (_, col) => {
                    const colHeader = generateColumnHeader(col);
                    const cellKey = `${colHeader}${row}`;
                    const isActive = isCellActive(row, col);
                    const cellValue = getCellValue(row, col);
                    const cell = gridData?.[cellKey] || {};
                    
                    const isEditedByOther = editingUsers[cellKey] && editingUsers[cellKey].userId !== user?.id;
                    const hasRemoteCursor = Object.values(userCursors).some(cursor => 
                      cursor.position?.cellKey === cellKey
                    );
                    const remoteCursor = Object.entries(userCursors).find(([userId, cursor]) => 
                      cursor.position?.cellKey === cellKey && userId !== user?.id
                    );
                    
                    return (
                      <td
                        key={col}
                        className={`min-w-[100px] h-8 border border-border relative ${
                          isActive ? 'ring-2 ring-primary ring-inset' : ''
                        } ${hasRemoteCursor ? 'ring-2 ring-orange-400 ring-inset' : ''}
                        ${isEditedByOther ? 'bg-success/5 border-green-300' : ''}`}
                        onClick={() => handleCellClick(row, col)}
                        onDoubleClick={() => handleCellDoubleClick(row, col)}
                      >
                        <input
                          ref={(el) => {
                            if (el) cellRefs.current[cellKey] = el;
                          }}
                          type="text"
                          value={isActive ? (cellValue ?? '') : formatCellValue(cellValue, cell)}
                          onChange={(e) => handleCellChange(row, col, e?.target?.value)}
                          onKeyDown={(e) => handleKeyDown(e, row, col)}
                          className={`w-full h-full px-2 text-xs border-none outline-none bg-transparent ${
                            (typeof cellValue === 'string' && cellValue.startsWith('=')) || (cell?.formula?.startsWith('=')) ? 'font-mono text-primary' : 'text-foreground'
                          } ${isActive ? 'bg-primary/5' : 'hover:bg-muted/50'}`}
                          placeholder=""
                        />
                        
                        {/* Cell indicator for formulas */}
                        {cellValue?.startsWith('=') && (
                          <div className="absolute top-0 left-0 w-2 h-2 bg-primary rounded-br-sm" />
                        )}
                        
                        {/* Remote user cursor indicator */}
                        {remoteCursor && (
                          <div className="absolute -top-5 left-0 z-20">
                            <div className="flex items-center space-x-1">
                              <Avatar className="w-4 h-4">
                                <AvatarFallback className="text-xs bg-orange-500 text-white">
                                  {remoteCursor[1].userName?.charAt(0) || 'U'}
                                </AvatarFallback>
                              </Avatar>
                              <Badge variant="secondary" className="text-xs px-1 py-0">
                                {remoteCursor[1].userName}
                              </Badge>
                            </div>
                            <div className="w-0.5 h-8 bg-orange-400 ml-2" />
                          </div>
                        )}
                        
                        {/* Recent edit indicator */}
                        {isEditedByOther && (
                          <div className="absolute -top-4 right-0 z-10">
                            <Badge variant="outline" className="text-xs bg-success/10 border-green-300">
                              {editingUsers[cellKey].userName}
                            </Badge>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SpreadsheetGrid;
