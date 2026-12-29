# Experiment manifest (fill in; no fabricated results)
dataset = "TBD"
model = "TBD"
seeds = [0, 1, 2, 3, 4]
arms = ["top_DPS", "top_FCS", "real_train"]
policies = ["corrected_UCB", "discounted_UCB", "LinUCB"]
reward = "delta_real_val_loss"
optimizer_steps_per_action = None
# Log: run_id, seed, checkpoint_id, pre_state, arm,
# pre_val_loss, post_val_loss, reward, optimizer_steps
# Never use test_data for scoring, tuning or selection.
