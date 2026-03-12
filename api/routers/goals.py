from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from database.db import get_connection
from utils.goal_service import check_daily_recorded, save_daily_goal, get_goal_metrics

router = APIRouter()

class GoalCheckInRequest(BaseModel):
    user_id: int
    goal_action: str  # "yes", "partial", "no"
    goal_activity: str
    effort_score: int # 1-10

class GoalUpdateRequest(BaseModel):
    user_id: int
    short_term: str
    long_term: str

@router.get("/{user_id}/status")
def get_daily_status(user_id: int):
    """Check if the user has already checked in today."""
    return {"checked_in": check_daily_recorded(user_id)}

@router.post("/checkin")
def submit_daily_checkin(req: GoalCheckInRequest):
    """Log a daily goal action."""
    if check_daily_recorded(req.user_id):
        raise HTTPException(status_code=400, detail="Daily goal already recorded for today.")
        
    success = save_daily_goal(
        user_id=req.user_id,
        goal_action=req.goal_action,
        goal_activity=req.goal_activity,
        effort_score=req.effort_score
    )
    
    # Trigger MCI Recalculation after goal progress updates
    from utils.scoring_service import calculate_and_save_mci
    calculate_and_save_mci(req.user_id)
    
    if success:
        return {"message": "Goal progress recorded successfully!"}
    raise HTTPException(status_code=500, detail="Failed to save goal.")

@router.put("/update")
def update_goals(req: GoalUpdateRequest):
    """Update user's active short-term and long-term goals."""
    if len(req.short_term) > 200 or len(req.long_term) > 200:
        raise HTTPException(status_code=400, detail="Goals must be under 200 characters.")
        
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE users SET short_term_goal = ?, long_term_goal = ? WHERE id = ?",
            (req.short_term, req.long_term, req.user_id)
        )
        conn.commit()
        
        # Check if actually updated
        if cursor.rowcount == 0:
            conn.close()
            raise HTTPException(status_code=404, detail="User not found")
            
        conn.close()
        return {"message": "Goals updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{user_id}/current")
def get_current_goals(user_id: int):
    """Fetch current goals for the user"""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT short_term_goal, long_term_goal FROM users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    conn.close()
    
    if not row:
         raise HTTPException(status_code=404, detail="User not found")
         
    return {
        "short_term": row["short_term_goal"] or "",
        "long_term": row["long_term_goal"] or ""
    }
